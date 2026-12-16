-- In-app notices. Rows are written by database functions in the same transaction as the event.
-- A signed-in user can read and mark only their own rows. They cannot insert.

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 40),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 300),
  href text not null check (href ~ '^/[A-Za-z0-9/_-]*$'),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc);
create index notifications_user_unread_idx
  on public.notifications (user_id)
  where read_at is null;

alter table public.notifications enable row level security;
alter table public.notifications force row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy notifications_select on public.notifications
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy notifications_update on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function public.notify_user(
  recipient uuid,
  kind text,
  title text,
  body text,
  href text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if recipient is null then
    return;
  end if;
  insert into public.notifications (user_id, kind, title, body, href)
  values (recipient, kind, left(title, 120), left(body, 300), href);
end $$;

revoke all on function public.notify_user(uuid, text, text, text, text) from public, anon, authenticated;

create or replace function public.notify_campaign_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  campaign_title text;
  brand uuid;
  href_brand text;
  href_creator text;
begin
  select title, brand_id into campaign_title, brand
  from public.campaigns
  where id = new.campaign_id;
  campaign_title := coalesce(campaign_title, 'Campaign');
  href_brand := '/brand/campaigns/' || new.campaign_id::text;
  href_creator := '/creator/campaigns/' || new.campaign_id::text;

  if tg_op = 'INSERT' and new.status = 'invited' then
    perform public.notify_user(new.creator_id, 'creator_invited', 'You are invited', campaign_title, href_creator);
  elsif tg_op = 'INSERT' and new.status = 'applied' then
    perform public.notify_user(brand, 'application_received', 'New application', campaign_title, href_brand);
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    if new.status = 'accepted' then
      perform public.notify_user(new.creator_id, 'application_accepted', 'Application accepted', campaign_title, href_creator);
    elsif new.status = 'declined' then
      perform public.notify_user(new.creator_id, 'application_declined', 'Application declined', campaign_title, href_creator);
    elsif new.status = 'submitted' then
      perform public.notify_user(brand, 'video_submitted', 'Video submitted', campaign_title, href_brand);
    elsif new.status = 'revision_requested' then
      perform public.notify_user(new.creator_id, 'revision_requested', 'Revision requested', campaign_title, href_creator);
    elsif new.status = 'approved' then
      perform public.notify_user(new.creator_id, 'video_approved', 'Video approved', campaign_title, href_creator);
    elsif new.status = 'paid' then
      perform public.notify_user(brand, 'payment_confirmed', 'Payment confirmed', campaign_title, href_brand);
    end if;
  end if;

  if tg_op = 'UPDATE'
     and old.payment_marked_at is null
     and new.payment_marked_at is not null then
    perform public.notify_user(new.creator_id, 'payment_marked', 'Payment marked paid', campaign_title, href_creator);
  end if;
  return new;
end $$;

revoke all on function public.notify_campaign_membership() from public, anon, authenticated;

drop trigger if exists campaign_creators_notify on public.campaign_creators;
create trigger campaign_creators_notify
  after insert or update of status, payment_marked_at on public.campaign_creators
  for each row execute function public.notify_campaign_membership();

create or replace function public.notify_payment_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_id uuid;
begin
  for admin_id in
    select id from public.profiles where role = 'admin'
  loop
    perform public.notify_user(
      admin_id,
      'payment_problem',
      'Payment problem reported',
      'A creator reported a payment problem. Review it in the admin reports.',
      '/home'
    );
  end loop;
  return new;
end $$;

revoke all on function public.notify_payment_report() from public, anon, authenticated;

create unique index if not exists payment_reports_campaign_creator_uidx
  on public.payment_reports (campaign_id, creator_id);

drop trigger if exists payment_reports_notify on public.payment_reports;
create trigger payment_reports_notify
  after insert on public.payment_reports
  for each row execute function public.notify_payment_report();

-- Creators who already saved a social sample link keep the row and get one notice.
insert into public.notifications (user_id, kind, title, body, href)
select creator.user_id,
       'replace_portfolio_links',
       'Replace a sample link',
       'A saved sample link points at a social profile. Replace it with a Google Drive, Dropbox, or other file link.',
       '/creator/profile'
from public.creator_profiles creator
where exists (
  select 1
  from unnest(creator.portfolio_links) as link
  where not public.is_public_portfolio_link(link)
)
and not exists (
  select 1
  from public.notifications notice
  where notice.user_id = creator.user_id
    and notice.kind = 'replace_portfolio_links'
);

-- Report that the brand has not marked a payment. Available 3 days after approval.
create or replace function public.creator_report_non_payment(campaign_id uuid, note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  cleaned text := nullif(btrim(coalesce(note, '')), '');
  member public.campaign_creators%rowtype;
  brand uuid;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if public.payments_enabled() then
    raise exception 'Creahive records payment after the platform confirms it.';
  end if;
  if cleaned is null or char_length(cleaned) > 1000 then
    raise exception 'Describe the problem in 1000 characters or less.';
  end if;

  select * into member
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and creator_id = uid
  for update;
  if not found or member.status <> 'approved' or member.payment_marked_at is not null then
    raise exception 'You can report non-payment after the video is approved and before it is marked paid.';
  end if;
  if member.status_changed_at > now() - interval '3 days' then
    raise exception 'You can report non-payment 3 days after the video is approved.';
  end if;
  if exists (
    select 1 from public.payment_reports
    where payment_reports.campaign_id = campaign_id
      and payment_reports.creator_id = uid
  ) then
    raise exception 'You already reported this payment.';
  end if;

  select brand_id into brand from public.campaigns where id = campaign_id;
  begin
    insert into public.payment_reports (campaign_id, creator_id, brand_id, note)
    values (campaign_id, uid, brand, cleaned);
  exception
    when unique_violation then
      raise exception 'You already reported this payment.';
  end;
end $$;

revoke all on function public.creator_report_non_payment(uuid, text) from public, anon;
grant execute on function public.creator_report_non_payment(uuid, text) to authenticated;
