-- Paste this after supabase/migrations/20261217032000_notifications.sql.
-- The payments-off migration must already be applied. This script rolls back.
-- The last grid is the result. Every detail should start with PASS.

begin;

update public.app_settings set payments_enabled = false where singleton;

create temp table notice_results (step text, detail text);
alter table notice_results enable row level security;

create temp table notice_ids (
  brand_id uuid,
  creator_id uuid,
  admin_id uuid,
  campaign_id uuid,
  unpaid_id uuid
);
alter table notice_ids enable row level security;

insert into notice_ids values (
  gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), null, null
);

insert into auth.users (
  id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select brand_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'notice-brand@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"brand"}'::jsonb, now(), now()
from notice_ids
union all
select creator_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'notice-creator@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"creator"}'::jsonb, now(), now()
from notice_ids
union all
select admin_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'notice-admin@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"creator"}'::jsonb, now(), now()
from notice_ids;

update public.profiles
  set role = 'admin'
  where id = (select admin_id from notice_ids);

insert into public.brand_profiles (
  user_id, brand_name, logo_url, description, category, content_types, ships_products, onboarding_completed
)
select brand_id, 'Notice Brand', 'https://example.com/logo.png', 'Notification test brand',
       'beauty', array['review'], false, true
from notice_ids;

insert into public.creator_profiles (
  user_id, display_name, photo_url, bio, city, state, languages, niches, content_formats,
  portfolio_links, starting_price_paise, turnaround_days, instagram_followers, open_to_barter, onboarding_completed
)
select creator_id, 'Notice Creator', 'https://example.com/a.jpg', 'Creator for the notification test.',
       'Mumbai', 'maharashtra', array['hindi'], array['beauty'], array['review'],
       array['https://example.com/sample-a'], 50000, 7, 12000, false, true
from notice_ids;

insert into public.campaigns (
  brand_id, title, brief, deliverables, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
)
select brand_id, 'Notice campaign', 'A short brief for the notification test.',
       'One 30 second video', 'organic_only', false,
       50000, 2, 10000, array['beauty'], array['hindi'],
       now() + interval '7 days', 7, 2, 5
from notice_ids;

insert into public.campaigns (
  brand_id, title, brief, deliverables, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
)
select brand_id, 'Unpaid campaign', 'A short brief for the non-payment test.',
       'One 30 second video', 'organic_only', false,
       50000, 2, 10000, array['beauty'], array['hindi'],
       now() + interval '7 days', 7, 2, 5
from notice_ids;

update notice_ids set campaign_id = (
  select id from public.campaigns where title = 'Notice campaign' order by created_at desc limit 1
);
update notice_ids set unpaid_id = (
  select id from public.campaigns where title = 'Unpaid campaign' order by created_at desc limit 1
);

select set_config('creahive.campaign_fn', 'on', true);

insert into public.campaign_creators (campaign_id, creator_id, status, status_changed_at)
select campaign_id, creator_id, 'invited', now() from notice_ids;

do $$
begin
  if exists (
    select 1 from public.notifications
    where user_id = (select creator_id from notice_ids) and kind = 'creator_invited'
  ) then
    insert into notice_results values ('a', 'PASS invite notifies the creator');
  else
    insert into notice_results values ('a', 'FAIL invite did not notify the creator');
  end if;
end $$;

update public.campaign_creators
  set status = 'accepted', agreed_pay_paise = 50000, status_changed_at = now()
  where campaign_id = (select campaign_id from notice_ids);

update public.campaign_creators
  set status = 'submitted', status_changed_at = now()
  where campaign_id = (select campaign_id from notice_ids);

do $$
begin
  if exists (
    select 1 from public.notifications
    where user_id = (select brand_id from notice_ids) and kind = 'video_submitted'
  ) and exists (
    select 1 from public.notifications
    where user_id = (select creator_id from notice_ids) and kind = 'application_accepted'
  ) then
    insert into notice_results values ('b', 'PASS accept and video submit notify the right people');
  else
    insert into notice_results values ('b', 'FAIL accept or video submit notice is missing');
  end if;
end $$;

update public.campaign_creators
  set status = 'revision_requested', status_changed_at = now()
  where campaign_id = (select campaign_id from notice_ids);
update public.campaign_creators
  set status = 'approved', status_changed_at = now()
  where campaign_id = (select campaign_id from notice_ids);
update public.campaign_creators
  set payment_marked_at = now(), payment_note = 'Paid by UPI'
  where campaign_id = (select campaign_id from notice_ids);
update public.campaign_creators
  set status = 'paid', status_changed_at = now()
  where campaign_id = (select campaign_id from notice_ids);

do $$
begin
  if exists (
    select 1 from public.notifications
    where user_id = (select creator_id from notice_ids) and kind = 'payment_marked'
  ) and exists (
    select 1 from public.notifications
    where user_id = (select brand_id from notice_ids) and kind = 'payment_confirmed'
  ) and exists (
    select 1 from public.notifications
    where user_id = (select creator_id from notice_ids) and kind = 'revision_requested'
  ) and exists (
    select 1 from public.notifications
    where user_id = (select creator_id from notice_ids) and kind = 'video_approved'
  ) then
    insert into notice_results values ('c', 'PASS revision, approval, marked paid, and confirmed notices exist');
  else
    insert into notice_results values ('c', 'FAIL a later status notice is missing');
  end if;
end $$;

insert into public.campaign_creators (campaign_id, creator_id, status, agreed_pay_paise, status_changed_at)
select unpaid_id, creator_id, 'approved', 50000, now() from notice_ids;

do $$
begin
  if exists (
    select 1 from public.notifications
    where user_id = (select creator_id from notice_ids)
      and kind = 'video_approved'
      and href like '%/creator/campaigns/' || (select unpaid_id::text from notice_ids)
  ) then
    insert into notice_results values ('d', 'FAIL inserting approved directly created an approval notice');
  else
    insert into notice_results values ('d', 'PASS a direct approved insert does not notify');
  end if;
end $$;

select set_config('request.jwt.claim.sub', (select creator_id::text from notice_ids), true);
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select creator_id from notice_ids))::text,
  true
);

do $$
begin
  perform public.creator_report_non_payment(
    (select unpaid_id from notice_ids),
    'The brand has not paid this video.'
  );
  insert into notice_results values ('e', 'FAIL non-payment was accepted before 3 days');
exception
  when others then
    if sqlerrm = 'You can report non-payment 3 days after the video is approved.' then
      insert into notice_results values ('e', 'PASS early non-payment report was rejected');
    else
      insert into notice_results values ('e', 'FAIL ' || sqlerrm);
    end if;
end $$;

update public.campaign_creators
  set status_changed_at = now() - interval '4 days'
  where campaign_id = (select unpaid_id from notice_ids);

do $$
begin
  perform public.creator_report_non_payment(
    (select unpaid_id from notice_ids),
    'Secret note the admin notice must not copy.'
  );
exception
  when others then
    insert into notice_results values ('f', 'FAIL ' || sqlerrm);
end $$;

do $$
declare
  body text;
begin
  select notifications.body into body
  from public.notifications
  where user_id = (select admin_id from notice_ids)
    and kind = 'payment_problem'
  order by created_at desc
  limit 1;
  if exists (select 1 from notice_results where step = 'f') then
    return;
  end if;
  if body is null then
    insert into notice_results values ('f', 'FAIL admin was not notified');
  elsif body like '%Secret note%' then
    insert into notice_results values ('f', 'FAIL the report note was copied into the notice');
  elsif exists (
    select 1 from public.payment_reports
    where campaign_id = (select unpaid_id from notice_ids)
  ) then
    insert into notice_results values ('f', 'PASS the report is stored and the admin notice hides the note');
  else
    insert into notice_results values ('f', 'FAIL the report row is missing');
  end if;
end $$;

do $$
declare
  creator uuid;
  own_count integer;
  other_count integer;
begin
  select creator_id into creator from notice_ids;
  execute 'set local role authenticated';
  select count(*) into own_count
  from public.notifications
  where user_id = creator;
  select count(*) into other_count
  from public.notifications
  where user_id <> creator;
  reset role;
  if own_count > 0 and other_count = 0 then
    insert into notice_results values ('g', 'PASS the creator can read only their own notices');
  else
    insert into notice_results values ('g', 'FAIL own ' || own_count || ' other ' || other_count);
  end if;
exception
  when others then
    reset role;
    insert into notice_results values ('g', 'FAIL ' || sqlerrm);
end $$;

select step, detail from notice_results order by step;

rollback;
