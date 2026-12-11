-- Paste this whole script into the Supabase SQL editor.
-- It creates a throwaway brand, two creators, and one admin, then rolls everything back.
-- Read the Messages / notices panel. Each line should start with PASS.
-- Nothing is left behind because the script ends with ROLLBACK.

begin;

create temp table campaign_test_results (
  step text,
  detail text
);

create temp table campaign_test_ids (
  brand_id uuid,
  eligible_id uuid,
  low_id uuid,
  admin_id uuid,
  campaign_id uuid
);

-- Temporary tables only. Row security here stops the SQL editor warning.
-- The script rolls these tables back, and they are not the campaign tables.
alter table campaign_test_results enable row level security;
alter table campaign_test_ids enable row level security;

insert into campaign_test_ids values (gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), null);

insert into auth.users (
  id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select brand_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'campaign-test-brand@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"brand"}'::jsonb, now(), now()
from campaign_test_ids
union all
select eligible_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'campaign-test-eligible@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"creator"}'::jsonb, now(), now()
from campaign_test_ids
union all
select low_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'campaign-test-low@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"creator"}'::jsonb, now(), now()
from campaign_test_ids
union all
select admin_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'campaign-test-admin@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"creator"}'::jsonb, now(), now()
from campaign_test_ids;

update public.profiles
  set role = 'admin'
  where id = (select admin_id from campaign_test_ids);

insert into public.brand_profiles (
  user_id, brand_name, logo_url, description, category, content_types, ships_products, onboarding_completed
)
select brand_id, 'Test Brand', 'https://example.com/logo.png', 'Campaign test brand',
       'beauty', array['review'], false, true
from campaign_test_ids;

insert into public.creator_profiles (
  user_id, display_name, photo_url, bio, city, state, languages, niches, content_formats,
  portfolio_links, starting_price_paise, turnaround_days, instagram_followers, open_to_barter, onboarding_completed
)
select eligible_id, 'Eligible Creator', 'https://example.com/a.jpg', 'Eligible for the test campaign.',
       'Mumbai', 'maharashtra', array['hindi'], array['beauty'], array['review'],
       array['https://example.com/sample-a'], 50000, 7, 12000, false, true
from campaign_test_ids
union all
select low_id, 'Low Creator', 'https://example.com/b.jpg', 'Too few followers for this campaign.',
       'Mumbai', 'maharashtra', array['hindi'], array['beauty'], array['review'],
       array['https://example.com/sample-b'], 50000, 7, 5000, false, true
from campaign_test_ids;

insert into public.campaigns (
  brand_id, title, brief, deliverables, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
)
select brand_id, 'Test campaign', 'A short brief for the data-layer test.',
       'One 30 second video', 'organic_only', false,
       50000, 1, 10000, array['beauty'], array['hindi'],
       now() + interval '7 days', 7, 2, 5
from campaign_test_ids;

update campaign_test_ids
  set campaign_id = (
    select id from public.campaigns
    where brand_id = (select brand_id from campaign_test_ids)
    order by created_at desc
    limit 1
  );

select set_config('request.jwt.claim.sub', (select brand_id::text from campaign_test_ids), true);
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select brand_id from campaign_test_ids))::text,
  true
);
select public.publish_campaign((select campaign_id from campaign_test_ids));

select set_config('request.jwt.claim.sub', (select admin_id::text from campaign_test_ids), true);
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select admin_id from campaign_test_ids))::text,
  true
);
select public.admin_mark_campaign_funded((select campaign_id from campaign_test_ids));

-- (a) An eligible creator can apply.
select set_config('request.jwt.claim.sub', (select eligible_id::text from campaign_test_ids), true);
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select eligible_id from campaign_test_ids))::text,
  true
);
select public.apply_to_campaign((select campaign_id from campaign_test_ids), 'Happy to film this.');

do $$
declare
  applied_status public.campaign_creator_status;
begin
  select status into applied_status
  from public.campaign_creators
  where creator_id = (select eligible_id from campaign_test_ids);
  if applied_status = 'applied' then
    insert into campaign_test_results values ('a', 'PASS eligible creator applied');
    raise notice 'PASS a: eligible creator applied';
  else
    insert into campaign_test_results values ('a', 'FAIL status is ' || coalesce(applied_status::text, 'missing'));
    raise notice 'FAIL a: status is %', applied_status;
  end if;
end $$;

-- (b) 5000 followers is rejected with a clear message.
do $$
begin
  perform set_config('request.jwt.claim.sub', (select low_id::text from campaign_test_ids), true);
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', (select low_id from campaign_test_ids))::text,
    true
  );
  perform public.apply_to_campaign((select campaign_id from campaign_test_ids), null);
  insert into campaign_test_results values ('b', 'FAIL low-follower creator was allowed to apply');
  raise notice 'FAIL b: low-follower creator was allowed to apply';
exception
  when others then
    if sqlerrm = 'This campaign needs 10k+ followers' then
      insert into campaign_test_results values ('b', 'PASS ' || sqlerrm);
      raise notice 'PASS b: %', sqlerrm;
    else
      insert into campaign_test_results values ('b', 'FAIL ' || sqlerrm);
      raise notice 'FAIL b: %', sqlerrm;
    end if;
end $$;

-- (c) Applying twice is rejected.
do $$
begin
  perform set_config('request.jwt.claim.sub', (select eligible_id::text from campaign_test_ids), true);
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', (select eligible_id from campaign_test_ids))::text,
    true
  );
  perform public.apply_to_campaign((select campaign_id from campaign_test_ids), null);
  insert into campaign_test_results values ('c', 'FAIL second application was allowed');
  raise notice 'FAIL c: second application was allowed';
exception
  when others then
    if sqlerrm = 'You have already applied to this campaign.' then
      insert into campaign_test_results values ('c', 'PASS ' || sqlerrm);
      raise notice 'PASS c: %', sqlerrm;
    else
      insert into campaign_test_results values ('c', 'FAIL ' || sqlerrm);
      raise notice 'FAIL c: %', sqlerrm;
    end if;
end $$;

-- (d) The brand cannot change the pay of a live campaign.
do $$
begin
  perform set_config('request.jwt.claim.sub', (select brand_id::text from campaign_test_ids), true);
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', (select brand_id from campaign_test_ids))::text,
    true
  );
  update public.campaigns
    set pay_per_creator_paise = 80000
    where id = (select campaign_id from campaign_test_ids);
  insert into campaign_test_results values ('d', 'FAIL live campaign pay was edited');
  raise notice 'FAIL d: live campaign pay was edited';
exception
  when others then
    if sqlerrm = 'Only a draft campaign can be edited.' then
      insert into campaign_test_results values ('d', 'PASS ' || sqlerrm);
      raise notice 'PASS d: %', sqlerrm;
    else
      insert into campaign_test_results values ('d', 'FAIL ' || sqlerrm);
      raise notice 'FAIL d: %', sqlerrm;
    end if;
end $$;

select step, detail from campaign_test_results order by step;

rollback;
