-- Campaigns data layer. No payments yet.
-- Status changes go through the functions in this file.
-- Minimum pay is 50000 paise (Rs 500), the same number as MIN_PAY_PER_CREATOR_PAISE
-- in config/platform-settings.ts. Changing it needs a new migration.
-- Usage right ids must match usageRightsOptions in config/profile-options.ts.
-- Status values must match features/campaigns/campaign-status.ts.

create type public.campaign_status as enum (
  'draft',
  'awaiting_funding',
  'live',
  'closed',
  'completed',
  'cancelled'
);

create type public.campaign_creator_status as enum (
  'invited',
  'applied',
  'accepted',
  'submitted',
  'revision_requested',
  'approved',
  'paid',
  'declined',
  'withdrawn',
  'expired'
);

create or replace function public.campaign_usage_right_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['organic_only', 'organic_and_ads']::text[];
$$;

revoke all on function public.campaign_usage_right_ids() from public, anon;
grant execute on function public.campaign_usage_right_ids() to authenticated;

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brand_profiles (user_id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  brief text not null check (char_length(brief) between 1 and 2000),
  deliverables text not null check (char_length(deliverables) between 1 and 500),
  dos_and_donts text check (dos_and_donts is null or char_length(dos_and_donts) between 1 and 1000),
  usage_rights text not null check (usage_rights = any (public.campaign_usage_right_ids())),
  product_provided boolean not null,
  -- 50000 paise is Rs 500. Keep this equal to MIN_PAY_PER_CREATOR_PAISE. A change needs a new migration.
  pay_per_creator_paise integer not null check (
    pay_per_creator_paise >= 50000
    and pay_per_creator_paise % 100 = 0
  ),
  spots_total integer not null check (spots_total between 1 and 100),
  min_followers integer not null check (min_followers >= 0),
  required_niches text[] not null check (
    public.is_allowed_text_list(required_niches, public.profile_niche_ids(), 1, 18)
  ),
  required_languages text[] not null check (
    public.is_allowed_text_list(required_languages, public.profile_language_ids(), 1, 23)
  ),
  apply_deadline timestamptz not null,
  content_due_days integer not null check (content_due_days between 1 and 365),
  revision_rounds integer not null check (revision_rounds between 0 and 3),
  review_window_days integer not null default 5 check (review_window_days between 1 and 30),
  status public.campaign_status not null default 'draft',
  funded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaign_creators (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_id uuid not null references public.creator_profiles (user_id) on delete cascade,
  status public.campaign_creator_status not null,
  note text check (note is null or char_length(note) between 1 and 300),
  -- Copied from the campaign when the brand accepts. Never edited after that.
  agreed_pay_paise integer check (
    agreed_pay_paise is null
    or (agreed_pay_paise >= 50000 and agreed_pay_paise % 100 = 0)
  ),
  applied_at timestamptz,
  accepted_at timestamptz,
  status_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, creator_id)
);

create index campaigns_status_idx on public.campaigns (status);
create index campaigns_brand_id_idx on public.campaigns (brand_id);
create index campaigns_required_niches_idx on public.campaigns using gin (required_niches);
create index campaigns_required_languages_idx on public.campaigns using gin (required_languages);
create index campaign_creators_creator_status_idx on public.campaign_creators (creator_id, status);
create index campaign_creators_campaign_status_idx on public.campaign_creators (campaign_id, status);

-- The signed-in user may read this campaign: the owning brand, a creator
-- looking at a live campaign, a creator who is already in it, or an admin.
create or replace function public.can_read_campaign(campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaigns c
    where c.id = campaign_id
      and (
        c.brand_id = (select auth.uid())
        or public.is_admin()
        or (
          c.status = 'live'
          and exists (
            select 1
            from public.profiles p
            where p.id = (select auth.uid())
              and p.role = 'creator'
          )
        )
        or exists (
          select 1
          from public.campaign_creators cc
          where cc.campaign_id = c.id
            and cc.creator_id = (select auth.uid())
        )
      )
  );
$$;

create or replace function public.can_read_campaign_creator(creator uuid, campaign uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select creator = (select auth.uid())
    or public.is_admin()
    or exists (
      select 1
      from public.campaigns c
      where c.id = campaign
        and c.brand_id = (select auth.uid())
    );
$$;

revoke all on function public.can_read_campaign(uuid) from public, anon;
revoke all on function public.can_read_campaign_creator(uuid, uuid) from public, anon;
grant execute on function public.can_read_campaign(uuid) to authenticated;
grant execute on function public.can_read_campaign_creator(uuid, uuid) to authenticated;

alter table public.campaigns enable row level security;
alter table public.campaigns force row level security;
revoke all on public.campaigns from anon, authenticated;
grant select on public.campaigns to authenticated;
grant insert (
  brand_id, title, brief, deliverables, dos_and_donts, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
) on public.campaigns to authenticated;
grant update (
  title, brief, deliverables, dos_and_donts, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
) on public.campaigns to authenticated;

create policy campaigns_select on public.campaigns
  for select to authenticated
  using (public.can_read_campaign(id));

create policy campaigns_insert on public.campaigns
  for insert to authenticated
  with check (
    brand_id = (select auth.uid())
    and public.has_role('brand')
    and status = 'draft'
    and funded_at is null
  );

create policy campaigns_update on public.campaigns
  for update to authenticated
  using (brand_id = (select auth.uid()) and public.has_role('brand') and status = 'draft')
  with check (
    brand_id = (select auth.uid())
    and public.has_role('brand')
    and status = 'draft'
    and funded_at is null
  );

alter table public.campaign_creators enable row level security;
alter table public.campaign_creators force row level security;
revoke all on public.campaign_creators from anon, authenticated;
grant select on public.campaign_creators to authenticated;

create policy campaign_creators_select on public.campaign_creators
  for select to authenticated
  using (public.can_read_campaign_creator(creator_id, campaign_id));

-- No insert, update, or delete policy. Functions own those writes.

create trigger campaigns_set_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

create trigger campaign_creators_set_updated_at
  before update on public.campaign_creators
  for each row execute function public.set_updated_at();

-- Blocks direct status edits, and blocks every edit once a campaign leaves draft
-- unless the caller is an admin. Functions set creahive.campaign_fn for this transaction.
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

  if old.status <> 'draft'
     and not public.is_admin()
     and coalesce(current_setting('creahive.campaign_fn', true), '') <> 'on' then
    raise exception 'Only a draft campaign can be edited.';
  end if;

  return new;
end $$;

create trigger campaigns_guard_update
  before update on public.campaigns
  for each row execute function public.guard_campaign_update();

create or replace function public.guard_campaign_creator_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and coalesce(current_setting('creahive.campaign_fn', true), '') <> 'on' then
    raise exception 'Applications can only be created through a campaign function.';
  end if;

  if tg_op = 'UPDATE' then
    if old.agreed_pay_paise is not null
       and new.agreed_pay_paise is distinct from old.agreed_pay_paise then
      raise exception 'The agreed pay cannot be changed.';
    end if;

    if (
      new.status is distinct from old.status
      or (old.agreed_pay_paise is null and new.agreed_pay_paise is not null)
    ) and coalesce(current_setting('creahive.campaign_fn', true), '') <> 'on' then
      raise exception 'Application status can only change through a campaign function.';
    end if;
  end if;

  if new.agreed_pay_paise is not null and new.status = 'applied' then
    raise exception 'Agreed pay is set when a creator is accepted, not when they apply.';
  end if;

  return new;
end $$;

create trigger campaign_creators_guard_write
  before insert or update on public.campaign_creators
  for each row execute function public.guard_campaign_creator_write();

revoke all on function public.guard_campaign_update() from public, anon, authenticated;
revoke all on function public.guard_campaign_creator_write() from public, anon, authenticated;

-- The only copy of the follower, niche, and language rules.
-- Returns a sentence when the creator cannot apply, or null when they can.
create or replace function public.creator_eligibility_message(campaign uuid, creator uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  minimum integer;
  followers integer;
  creator_niches text[];
  creator_languages text[];
  needed_niches text[];
  needed_languages text[];
  follower_label text;
begin
  select c.min_followers, c.required_niches, c.required_languages,
         p.instagram_followers, p.niches, p.languages
    into minimum, needed_niches, needed_languages, followers, creator_niches, creator_languages
  from public.campaigns c
  left join public.creator_profiles p on p.user_id = creator
  where c.id = campaign;

  if minimum is null then
    return 'This campaign does not exist.';
  end if;

  if followers is null then
    return 'Finish your creator profile before applying.';
  end if;

  if followers < minimum then
    if minimum >= 1000 and minimum % 1000 = 0 then
      follower_label := (minimum / 1000)::text || 'k+';
    else
      follower_label := minimum::text || '+';
    end if;
    return 'This campaign needs ' || follower_label || ' followers';
  end if;

  if not (creator_niches && needed_niches) then
    return 'Your niches do not match this campaign.';
  end if;

  if not (creator_languages && needed_languages) then
    return 'Your languages do not match this campaign.';
  end if;

  return null;
end $$;

create or replace function public.is_creator_eligible(campaign uuid, creator uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.creator_eligibility_message(campaign, creator) is null;
$$;

revoke all on function public.creator_eligibility_message(uuid, uuid) from public, anon, authenticated;
revoke all on function public.is_creator_eligible(uuid, uuid) from public, anon;
grant execute on function public.is_creator_eligible(uuid, uuid) to authenticated;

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
  update public.campaigns
    set status = 'awaiting_funding'
    where id = campaign_id;
end $$;

-- TEMPORARY placeholder until a payment provider marks a campaign as funded.
-- Admin only. Do not call this from the brand app.
create or replace function public.admin_mark_campaign_funded(campaign_id uuid)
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
  if uid is null or not public.is_admin() then
    raise exception 'Only an admin can mark a campaign as funded.';
  end if;

  select * into row
  from public.campaigns
  where id = campaign_id
  for update;

  if not found then
    raise exception 'This campaign does not exist.';
  end if;

  if row.status <> 'awaiting_funding' then
    raise exception 'Only a campaign that is awaiting funding can be marked funded.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaigns
    set status = 'live',
        funded_at = now()
    where id = campaign_id;
end $$;

create or replace function public.apply_to_campaign(campaign_id uuid, note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  row public.campaigns%rowtype;
  cleaned_note text := nullif(btrim(coalesce(note, '')), '');
  reason text;
  spots_held integer;
  -- Applied does not hold a spot. These do.
  holding_statuses public.campaign_creator_status[] := array[
    'accepted', 'submitted', 'revision_requested', 'approved', 'paid'
  ]::public.campaign_creator_status[];
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;

  if not exists (
    select 1
    from public.profiles p
    join public.creator_profiles c on c.user_id = p.id
    where p.id = uid
      and p.role = 'creator'
      and c.onboarding_completed
  ) then
    raise exception 'Finish your creator profile before applying.';
  end if;

  if cleaned_note is not null and char_length(cleaned_note) > 300 then
    raise exception 'The note must be 300 characters or less.';
  end if;

  select * into row
  from public.campaigns
  where id = campaign_id
  for update;

  if not found then
    raise exception 'This campaign does not exist.';
  end if;

  if row.status <> 'live' then
    raise exception 'This campaign is not open for applications.';
  end if;

  if row.apply_deadline <= now() then
    raise exception 'The apply deadline for this campaign has passed.';
  end if;

  if exists (
    select 1
    from public.campaign_creators
    where campaign_creators.campaign_id = campaign_id
      and creator_id = uid
  ) then
    raise exception 'You have already applied to this campaign.';
  end if;

  if not public.is_creator_eligible(campaign_id, uid) then
    reason := public.creator_eligibility_message(campaign_id, uid);
    raise exception '%', coalesce(reason, 'You are not eligible for this campaign.');
  end if;

  select count(*) into spots_held
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and status = any (holding_statuses);

  if spots_held >= row.spots_total then
    raise exception 'This campaign is full.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  insert into public.campaign_creators (
    campaign_id, creator_id, status, note, applied_at, status_changed_at
  )
  values (campaign_id, uid, 'applied', cleaned_note, now(), now());
end $$;

create or replace function public.withdraw_application(campaign_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  current_status public.campaign_creator_status;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;

  select status into current_status
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and creator_id = uid
  for update;

  if current_status is null then
    raise exception 'You have not applied to this campaign.';
  end if;

  if current_status <> 'applied' then
    raise exception 'You can only withdraw an application that is still waiting.';
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaign_creators
    set status = 'withdrawn',
        status_changed_at = now()
    where campaign_creators.campaign_id = campaign_id
      and creator_id = uid;
end $$;

revoke all on function public.publish_campaign(uuid) from public, anon;
revoke all on function public.admin_mark_campaign_funded(uuid) from public, anon;
revoke all on function public.apply_to_campaign(uuid, text) from public, anon;
revoke all on function public.withdraw_application(uuid) from public, anon;
grant execute on function public.publish_campaign(uuid) to authenticated;
grant execute on function public.admin_mark_campaign_funded(uuid) to authenticated;
grant execute on function public.apply_to_campaign(uuid, text) to authenticated;
grant execute on function public.withdraw_application(uuid) to authenticated;
