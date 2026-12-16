-- Brand and creator actions that the campaign screens call.
-- Status changes still go through functions. Direct updates stay blocked.
-- 15 percent matches PLATFORM_COMMISSION_PERCENT in config/platform-settings.ts.
-- A funding reference does not make a campaign live. An admin still confirms payment.

alter table public.campaign_creators
  add column delivery_note text,
  add column delivery_path text,
  add column revision_feedback text,
  add column submitted_at timestamptz,
  add column revisions_used integer not null default 0;

alter table public.campaign_creators
  add constraint campaign_creators_delivery_note_check
    check (delivery_note is null or char_length(delivery_note) between 1 and 2000),
  add constraint campaign_creators_revision_feedback_check
    check (revision_feedback is null or char_length(revision_feedback) between 1 and 1000),
  add constraint campaign_creators_delivery_path_check
    check (
      delivery_path is null
      or delivery_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(mp4|mov|webm)$'
    ),
  add constraint campaign_creators_revisions_used_check
    check (revisions_used between 0 and 3);

create table public.campaign_funding_requests (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null unique references public.campaigns (id) on delete cascade,
  brand_id uuid not null references public.brand_profiles (user_id) on delete cascade,
  utr text not null check (utr ~ '^[A-Za-z0-9]{6,22}$'),
  gross_paise integer not null check (gross_paise > 0),
  fee_paise integer not null check (fee_paise >= 0),
  total_paise integer not null check (total_paise = gross_paise + fee_paise),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.campaign_funding_requests enable row level security;
alter table public.campaign_funding_requests force row level security;
revoke all on public.campaign_funding_requests from anon, authenticated;
grant select on public.campaign_funding_requests to authenticated;

create policy campaign_funding_select on public.campaign_funding_requests
  for select to authenticated
  using (brand_id = (select auth.uid()) or public.is_admin());

create index campaign_funding_brand_idx on public.campaign_funding_requests (brand_id);

create trigger campaign_funding_set_updated_at
  before update on public.campaign_funding_requests
  for each row execute function public.set_updated_at();

create table public.notification_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  campaign_updates boolean not null default true,
  messages boolean not null default true,
  payouts boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;
alter table public.notification_preferences force row level security;
revoke all on public.notification_preferences from anon, authenticated;
grant select, insert, update on public.notification_preferences to authenticated;

create policy notification_preferences_select on public.notification_preferences
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy notification_preferences_insert on public.notification_preferences
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy notification_preferences_update on public.notification_preferences
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create trigger notification_preferences_set_updated_at
  before update on public.notification_preferences
  for each row execute function public.set_updated_at();

create table public.brand_billing (
  user_id uuid primary key references public.brand_profiles (user_id) on delete cascade,
  company_name text not null check (char_length(company_name) between 2 and 80),
  gstin text check (
    gstin is null
    or gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'
  ),
  address text not null check (char_length(address) between 8 and 500),
  updated_at timestamptz not null default now()
);

alter table public.brand_billing enable row level security;
alter table public.brand_billing force row level security;
revoke all on public.brand_billing from anon, authenticated;
grant select, insert, update on public.brand_billing to authenticated;

create policy brand_billing_select on public.brand_billing
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy brand_billing_insert on public.brand_billing
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.has_role('brand'));

create policy brand_billing_update on public.brand_billing
  for update to authenticated
  using (user_id = (select auth.uid()) and public.has_role('brand'))
  with check (user_id = (select auth.uid()) and public.has_role('brand'));

create trigger brand_billing_set_updated_at
  before update on public.brand_billing
  for each row execute function public.set_updated_at();

-- Payout details are encrypted by the server. The signed-in user cannot read this table.
create table public.creator_payout_details (
  user_id uuid primary key references public.creator_profiles (user_id) on delete cascade,
  method text not null check (method in ('upi', 'bank')),
  payload_encrypted text not null check (char_length(payload_encrypted) between 20 and 2000),
  last4 text not null check (last4 ~ '^[A-Za-z0-9]{4}$'),
  updated_at timestamptz not null default now()
);

alter table public.creator_payout_details enable row level security;
alter table public.creator_payout_details force row level security;
revoke all on public.creator_payout_details from anon, authenticated;

create trigger creator_payout_details_set_updated_at
  before update on public.creator_payout_details
  for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'deliverables',
  'deliverables',
  false,
  104857600,
  array['video/mp4', 'video/quicktime', 'video/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Signed uploads use the service role. No client policy can read another creator's video.

create or replace function public.close_campaign(campaign_id uuid)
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

  select * into row from public.campaigns where id = campaign_id for update;
  if not found or row.brand_id <> uid then
    raise exception 'You can only close your own campaign.';
  end if;
  if row.status <> 'live' then
    raise exception 'Only a live campaign can be closed.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaigns set status = 'closed' where id = campaign_id;
end $$;

create or replace function public.invite_to_campaign(campaign_id uuid, creator_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  row public.campaigns%rowtype;
  spots_held integer;
  holding public.campaign_creator_status[] := array[
    'accepted', 'submitted', 'revision_requested', 'approved', 'paid'
  ]::public.campaign_creator_status[];
  reason text;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;

  select * into row from public.campaigns where id = campaign_id for update;
  if not found or row.brand_id <> uid then
    raise exception 'You can only invite creators to your own campaign.';
  end if;
  if row.status <> 'live' then
    raise exception 'Invites are available after the campaign is live.';
  end if;
  if row.apply_deadline <= now() then
    raise exception 'The apply deadline for this campaign has passed.';
  end if;
  if not exists (
    select 1
    from public.creator_profiles c
    join public.profiles p on p.id = c.user_id
    where c.user_id = creator_id
      and p.role = 'creator'
      and c.onboarding_completed
  ) then
    raise exception 'That creator cannot be invited yet.';
  end if;
  if exists (
    select 1 from public.campaign_creators
    where campaign_creators.campaign_id = campaign_id
      and campaign_creators.creator_id = creator_id
  ) then
    raise exception 'This creator is already on the campaign.';
  end if;
  if not public.is_creator_eligible(campaign_id, creator_id) then
    reason := public.creator_eligibility_message(campaign_id, creator_id);
    raise exception '%', coalesce(reason, 'This creator is not eligible.');
  end if;

  select count(*) into spots_held
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and status = any (holding);
  if spots_held >= row.spots_total then
    raise exception 'This campaign is full.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  insert into public.campaign_creators (
    campaign_id, creator_id, status, status_changed_at
  ) values (campaign_id, creator_id, 'invited', now());
end $$;

create or replace function public.decide_application(campaign_id uuid, creator_id uuid, decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  row public.campaigns%rowtype;
  current_status public.campaign_creator_status;
  spots_held integer;
  holding public.campaign_creator_status[] := array[
    'accepted', 'submitted', 'revision_requested', 'approved', 'paid'
  ]::public.campaign_creator_status[];
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if decision not in ('accept', 'decline') then
    raise exception 'Choose accept or decline.';
  end if;

  select * into row from public.campaigns where id = campaign_id for update;
  if not found or row.brand_id <> uid then
    raise exception 'You can only review applicants on your own campaign.';
  end if;
  if row.status <> 'live' then
    raise exception 'Applicants can be reviewed only while the campaign is live.';
  end if;

  select status into current_status
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and campaign_creators.creator_id = creator_id
  for update;
  if current_status is null then
    raise exception 'This application does not exist.';
  end if;
  if current_status <> 'applied' then
    raise exception 'Only a waiting application can be accepted or declined.';
  end if;

  if decision = 'accept' then
    select count(*) into spots_held
    from public.campaign_creators
    where campaign_creators.campaign_id = campaign_id
      and status = any (holding);
    if spots_held >= row.spots_total then
      raise exception 'This campaign is full.';
    end if;
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaign_creators
    set status = case when decision = 'accept' then 'accepted'::public.campaign_creator_status else 'declined'::public.campaign_creator_status end,
        accepted_at = case when decision = 'accept' then now() else accepted_at end,
        agreed_pay_paise = case
          when decision = 'accept' and agreed_pay_paise is null then row.pay_per_creator_paise
          else agreed_pay_paise
        end,
        status_changed_at = now()
    where campaign_creators.campaign_id = campaign_id
      and campaign_creators.creator_id = creator_id;
end $$;

create or replace function public.submit_delivery(campaign_id uuid, note text, delivery_path text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  current_status public.campaign_creator_status;
  cleaned text := nullif(btrim(coalesce(note, '')), '');
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if cleaned is null or char_length(cleaned) > 2000 then
    raise exception 'Add a short note about the video, up to 2000 characters.';
  end if;
  if delivery_path is null
     or delivery_path !~ ('^' || uid::text || '/' || campaign_id::text || '/[0-9a-f-]{36}\.(mp4|mov|webm)$') then
    raise exception 'Upload the video before submitting.';
  end if;

  select status into current_status
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and creator_id = uid
  for update;
  if current_status is null then
    raise exception 'You are not on this campaign.';
  end if;
  if current_status not in ('accepted', 'revision_requested') then
    raise exception 'You can submit only after you are accepted, or when a revision is requested.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaign_creators
    set status = 'submitted',
        delivery_note = cleaned,
        delivery_path = submit_delivery.delivery_path,
        submitted_at = now(),
        status_changed_at = now()
    where campaign_creators.campaign_id = campaign_id
      and creator_id = uid;
end $$;

create or replace function public.review_delivery(
  campaign_id uuid,
  creator_id uuid,
  decision text,
  feedback text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  row public.campaigns%rowtype;
  member public.campaign_creators%rowtype;
  cleaned text := nullif(btrim(coalesce(feedback, '')), '');
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;
  if decision not in ('approve', 'revision') then
    raise exception 'Choose approve or revision.';
  end if;

  select * into row from public.campaigns where id = campaign_id for update;
  if not found or row.brand_id <> uid then
    raise exception 'You can only review videos on your own campaign.';
  end if;

  select * into member
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and campaign_creators.creator_id = creator_id
  for update;
  if not found then
    raise exception 'This submission does not exist.';
  end if;
  if member.status <> 'submitted' then
    raise exception 'Only a submitted video can be reviewed.';
  end if;

  if decision = 'revision' then
    if cleaned is null or char_length(cleaned) > 1000 then
      raise exception 'Add revision feedback, up to 1000 characters.';
    end if;
    if member.revisions_used >= row.revision_rounds then
      raise exception 'The revision limit for this creator has been reached.';
    end if;
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaign_creators
    set status = case
          when decision = 'approve' then 'approved'::public.campaign_creator_status
          else 'revision_requested'::public.campaign_creator_status
        end,
        revision_feedback = case when decision = 'revision' then cleaned else revision_feedback end,
        revisions_used = case when decision = 'revision' then revisions_used + 1 else revisions_used end,
        status_changed_at = now()
    where id = member.id;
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

revoke all on function public.close_campaign(uuid) from public, anon;
revoke all on function public.invite_to_campaign(uuid, uuid) from public, anon;
revoke all on function public.decide_application(uuid, uuid, text) from public, anon;
revoke all on function public.submit_delivery(uuid, text, text) from public, anon;
revoke all on function public.review_delivery(uuid, uuid, text, text) from public, anon;
revoke all on function public.request_campaign_funding(uuid, text) from public, anon;
grant execute on function public.close_campaign(uuid) to authenticated;
grant execute on function public.invite_to_campaign(uuid, uuid) to authenticated;
grant execute on function public.decide_application(uuid, uuid, text) to authenticated;
grant execute on function public.submit_delivery(uuid, text, text) to authenticated;
grant execute on function public.review_delivery(uuid, uuid, text, text) to authenticated;
grant execute on function public.request_campaign_funding(uuid, text) to authenticated;
