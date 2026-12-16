-- Payments-off beta. Creahive does not move money while payments_enabled is false.
-- One row in app_settings is the switch. Publish, chat, and settlement all read it.
-- This file sorts after 20261216233000 so a fresh replay does not lose these replacements.

create table public.app_settings (
  singleton boolean primary key default true check (singleton),
  payments_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (singleton, payments_enabled) values (true, false);

alter table public.app_settings enable row level security;
alter table public.app_settings force row level security;
revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to authenticated;
grant update (payments_enabled) on public.app_settings to authenticated;

create policy app_settings_select on public.app_settings
  for select to authenticated
  using (true);

create policy app_settings_update on public.app_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create trigger app_settings_set_updated_at
  before update on public.app_settings
  for each row execute function public.set_updated_at();

-- The only database read of the switch. Other functions call this.
create or replace function public.payments_enabled()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select payments_enabled from public.app_settings where singleton),
    false
  );
$$;

revoke all on function public.payments_enabled() from public, anon, authenticated;

alter table public.campaign_creators
  add column payment_marked_at timestamptz,
  add column payment_note text;

alter table public.campaign_creators
  add constraint campaign_creators_payment_note_check
    check (payment_note is null or char_length(payment_note) between 1 and 200),
  add constraint campaign_creators_payment_mark_check
    check (payment_note is null or payment_marked_at is not null);

-- A creator's report. Admins can read it. Clients cannot write it.
create table public.payment_reports (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  brand_id uuid not null references public.profiles (id) on delete cascade,
  note text not null check (char_length(note) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index payment_reports_campaign_id_idx on public.payment_reports (campaign_id);
create index payment_reports_creator_id_idx on public.payment_reports (creator_id);
create index payment_reports_brand_id_idx on public.payment_reports (brand_id);
create index payment_reports_created_at_idx on public.payment_reports (created_at desc);

alter table public.payment_reports enable row level security;
alter table public.payment_reports force row level security;
revoke all on public.payment_reports from anon, authenticated;
grant select on public.payment_reports to authenticated;

create policy payment_reports_admin_select on public.payment_reports
  for select to authenticated
  using (public.is_admin());

-- Status may change through a campaign function. Pay may not, even in that same transaction.
create or replace function public.guard_campaign_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.brand_id is distinct from old.brand_id then
    raise exception 'The brand on a campaign cannot be changed.';
  end if;

  if new.status is distinct from old.status
     or new.funded_at is distinct from old.funded_at then
    if coalesce(current_setting('creahive.campaign_fn', true), '') <> 'on' then
      raise exception 'Campaign status can only change through a campaign function.';
    end if;
  end if;

  if old.status <> 'draft' and not public.is_admin() then
    if new.title is distinct from old.title
       or new.brief is distinct from old.brief
       or new.deliverables is distinct from old.deliverables
       or new.dos_and_donts is distinct from old.dos_and_donts
       or new.usage_rights is distinct from old.usage_rights
       or new.product_provided is distinct from old.product_provided
       or new.pay_per_creator_paise is distinct from old.pay_per_creator_paise
       or new.spots_total is distinct from old.spots_total
       or new.min_followers is distinct from old.min_followers
       or new.required_niches is distinct from old.required_niches
       or new.required_languages is distinct from old.required_languages
       or new.apply_deadline is distinct from old.apply_deadline
       or new.content_due_days is distinct from old.content_due_days
       or new.revision_rounds is distinct from old.revision_rounds
       or new.review_window_days is distinct from old.review_window_days
    then
      raise exception 'Only a draft campaign can be edited.';
    end if;
  end if;

  return new;
end $$;

revoke all on function public.guard_campaign_update() from public, anon, authenticated;

create or replace function public.publish_campaign(campaign_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  row public.campaigns%rowtype;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;

  select * into row
  from public.campaigns
  where id = campaign_id
  for update;

  if not found or row.brand_id <> uid then
    raise exception 'You can only publish your own campaign.';
  end if;

  if not exists (
    select 1 from public.profiles where id = uid and role = 'brand'
  ) then
    raise exception 'Only a brand can publish a campaign.';
  end if;

  if row.status <> 'draft' then
    raise exception 'Only a draft campaign can be published.';
  end if;

  if row.apply_deadline <= now() then
    raise exception 'The apply deadline must be in the future.';
  end if;

  if char_length(row.title) < 1
     or char_length(row.brief) < 1
     or char_length(row.deliverables) < 1
     or cardinality(row.required_niches) < 1
     or cardinality(row.required_languages) < 1 then
    raise exception 'Fill in every required field before publishing.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  if public.payments_enabled() then
    update public.campaigns
      set status = 'awaiting_funding'
      where id = campaign_id;
  else
    -- No platform payment, so the campaign is open immediately. funded_at stays empty.
    update public.campaigns
      set status = 'live'
      where id = campaign_id;
  end if;
end $$;

create or replace function public.request_campaign_funding(campaign_id uuid, utr text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  row public.campaigns%rowtype;
  cleaned text := upper(btrim(coalesce(utr, '')));
  gross integer;
  fee integer;
  existing_status text;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if not public.payments_enabled() then
    raise exception 'Creahive does not process payments during the beta.';
  end if;
  if cleaned !~ '^[A-Z0-9]{6,22}$' then
    raise exception 'Enter the 6 to 22 character payment reference.';
  end if;

  select * into row from public.campaigns where id = campaign_id for update;
  if not found or row.brand_id <> uid then
    raise exception 'You can only fund your own campaign.';
  end if;
  if row.status <> 'awaiting_funding' then
    raise exception 'Publish the campaign before sending a payment reference.';
  end if;

  -- 15 percent is PLATFORM_COMMISSION_PERCENT. Changing it needs a new migration.
  gross := row.pay_per_creator_paise * row.spots_total;
  fee := round(gross * 15 / 100.0)::integer;

  select status into existing_status
  from public.campaign_funding_requests
  where campaign_funding_requests.campaign_id = campaign_id
  for update;

  if existing_status = 'confirmed' then
    raise exception 'This payment is already confirmed.';
  end if;

  if existing_status is null then
    insert into public.campaign_funding_requests (
      campaign_id, brand_id, utr, gross_paise, fee_paise, total_paise
    ) values (campaign_id, uid, cleaned, gross, fee, gross + fee);
  else
    update public.campaign_funding_requests
      set utr = cleaned,
          gross_paise = gross,
          fee_paise = fee,
          total_paise = gross + fee,
          status = 'pending'
      where campaign_funding_requests.campaign_id = campaign_id;
  end if;
end $$;

-- The brand records that they paid the creator. Status stays approved until the creator confirms.
create or replace function public.brand_mark_creator_paid(
  campaign_id uuid,
  creator_id uuid,
  note text default null
)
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
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if public.payments_enabled() then
    raise exception 'Creahive records payment after the platform confirms it.';
  end if;
  if cleaned is not null and char_length(cleaned) > 200 then
    raise exception 'The payment note must be 200 characters or less.';
  end if;
  if not exists (
    select 1 from public.campaigns
    where id = campaign_id and brand_id = uid
  ) then
    raise exception 'You can only mark payment on your own campaign.';
  end if;

  select * into member
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and campaign_creators.creator_id = creator_id
  for update;
  if not found then
    raise exception 'This creator is not on the campaign.';
  end if;
  -- A second click keeps the first note and does not change a confirmed row.
  if member.status = 'paid' or member.payment_marked_at is not null then
    return;
  end if;
  if member.status <> 'approved' then
    raise exception 'Approve the video before marking it paid.';
  end if;

  update public.campaign_creators
    set payment_marked_at = now(),
        payment_note = cleaned
    where id = member.id;
end $$;

create or replace function public.creator_confirm_payment(campaign_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  member public.campaign_creators%rowtype;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if public.payments_enabled() then
    raise exception 'Creahive records payment after the platform confirms it.';
  end if;

  select * into member
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and creator_id = uid
  for update;
  if not found then
    raise exception 'You can only confirm a payment sent to you.';
  end if;
  if member.status = 'paid' then
    return;
  end if;
  if member.status <> 'approved' or member.payment_marked_at is null then
    raise exception 'The brand has not marked this payment yet.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaign_creators
    set status = 'paid',
        status_changed_at = now()
    where id = member.id;
end $$;

create or replace function public.creator_report_payment_problem(campaign_id uuid, note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  cleaned text := nullif(btrim(coalesce(note, '')), '');
  brand uuid;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if cleaned is null or char_length(cleaned) > 1000 then
    raise exception 'Describe the problem in 1000 characters or less.';
  end if;
  if not exists (
    select 1 from public.campaign_creators
    where campaign_creators.campaign_id = campaign_id
      and creator_id = uid
      and payment_marked_at is not null
  ) then
    raise exception 'You can only report a payment the brand has marked.';
  end if;

  select brand_id into brand from public.campaigns where id = campaign_id;
  insert into public.payment_reports (campaign_id, creator_id, brand_id, note)
  values (campaign_id, uid, brand, cleaned);
end $$;

revoke all on function public.brand_mark_creator_paid(uuid, uuid, text) from public, anon;
revoke all on function public.creator_confirm_payment(uuid) from public, anon;
revoke all on function public.creator_report_payment_problem(uuid, text) from public, anon;
grant execute on function public.brand_mark_creator_paid(uuid, uuid, text) to authenticated;
grant execute on function public.creator_confirm_payment(uuid) to authenticated;
grant execute on function public.creator_report_payment_problem(uuid, text) to authenticated;

-- A campaign group opens when the campaign is live and a creator is accepted.
-- funded_at is required only while Creahive is taking the payment.
create or replace function public.chat_sync_campaign(campaign uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.campaigns;
  thread uuid;
begin
  select * into c from public.campaigns where id = campaign;
  if not found or c.status not in ('live', 'closed', 'completed') then
    return;
  end if;
  if public.payments_enabled() and c.funded_at is null then
    return;
  end if;

  insert into public.chat_conversations (kind, campaign_id, brand_id, title)
  values ('group', c.id, c.brand_id, c.title)
  on conflict (campaign_id) where kind = 'group'
  do update set title = excluded.title
  returning id into thread;

  insert into public.chat_members (conversation_id, user_id)
  values (thread, c.brand_id)
  on conflict do nothing;

  insert into public.chat_members (conversation_id, user_id)
  select thread, creator_id
  from public.campaign_creators
  where campaign_id = campaign
    and status in ('accepted', 'submitted', 'revision_requested', 'approved', 'paid')
  on conflict do nothing;

  delete from public.chat_members cm
  where cm.conversation_id = thread
    and cm.user_id <> c.brand_id
    and not exists (
      select 1 from public.campaign_creators cc
      where cc.campaign_id = campaign
        and cc.creator_id = cm.user_id
        and cc.status in ('accepted', 'submitted', 'revision_requested', 'approved', 'paid')
    );
end $$;

-- Campaigns already waiting on a platform payment cannot move while the switch is off.
select set_config('creahive.campaign_fn', 'on', true);
update public.campaigns
  set status = 'live'
  where status = 'awaiting_funding'
    and not public.payments_enabled();
