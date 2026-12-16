-- Paste this whole script into the Supabase SQL editor after applying
-- supabase/migrations/20261217013000_payments_off_beta.sql.
-- It rolls back at the end. Read the notices. Each line should start with PASS.

begin;

update public.app_settings set payments_enabled = false where singleton;

create temp table payments_off_results (
  step text,
  detail text
);
alter table payments_off_results enable row level security;

create temp table payments_off_ids (
  brand_id uuid,
  creator_id uuid,
  campaign_id uuid,
  second_id uuid
);
alter table payments_off_ids enable row level security;

insert into payments_off_ids values (gen_random_uuid(), gen_random_uuid(), null, null);

insert into auth.users (
  id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select brand_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'payments-off-brand@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"brand"}'::jsonb, now(), now()
from payments_off_ids
union all
select creator_id, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
       'payments-off-creator@example.com',
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"role":"creator"}'::jsonb, now(), now()
from payments_off_ids;

insert into public.brand_profiles (
  user_id, brand_name, logo_url, description, category, content_types, ships_products, onboarding_completed
)
select brand_id, 'Beta Brand', 'https://example.com/logo.png', 'Payments off test brand',
       'beauty', array['review'], false, true
from payments_off_ids;

insert into public.creator_profiles (
  user_id, display_name, photo_url, bio, city, state, languages, niches, content_formats,
  portfolio_links, starting_price_paise, turnaround_days, instagram_followers, open_to_barter, onboarding_completed
)
select creator_id, 'Beta Creator', 'https://example.com/a.jpg', 'Creator for the payments off test.',
       'Mumbai', 'maharashtra', array['hindi'], array['beauty'], array['review'],
       array['https://example.com/sample-a'], 50000, 7, 12000, false, true
from payments_off_ids;

insert into public.campaigns (
  brand_id, title, brief, deliverables, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
)
select brand_id, 'Beta campaign', 'A short brief for the payments off test.',
       'One 30 second video', 'organic_only', false,
       50000, 1, 10000, array['beauty'], array['hindi'],
       now() + interval '7 days', 7, 2, 5
from payments_off_ids;

update payments_off_ids
  set campaign_id = (
    select id from public.campaigns
    where brand_id = (select brand_id from payments_off_ids)
    order by created_at desc
    limit 1
  );

select set_config('request.jwt.claim.sub', (select brand_id::text from payments_off_ids), true);
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select brand_id from payments_off_ids))::text,
  true
);
select public.publish_campaign((select campaign_id from payments_off_ids));

-- (a) Publishing while payments are off goes straight to live, without a funding timestamp.
do $$
declare
  row public.campaigns%rowtype;
begin
  select * into row from public.campaigns where id = (select campaign_id from payments_off_ids);
  if row.status = 'live' and row.funded_at is null then
    insert into payments_off_results values ('a', 'PASS publish went live without funding');
    raise notice 'PASS a: publish went live without funding';
  else
    insert into payments_off_results values ('a', 'FAIL status ' || row.status);
    raise notice 'FAIL a: status % funded_at %', row.status, row.funded_at;
  end if;
end $$;

-- (b) Pay still cannot change after the campaign is live.
do $$
begin
  update public.campaigns
    set pay_per_creator_paise = 80000
    where id = (select campaign_id from payments_off_ids);
  insert into payments_off_results values ('b', 'FAIL live campaign pay was edited');
  raise notice 'FAIL b: live campaign pay was edited';
exception
  when others then
    if sqlerrm = 'Only a draft campaign can be edited.' then
      insert into payments_off_results values ('b', 'PASS ' || sqlerrm);
      raise notice 'PASS b: %', sqlerrm;
    else
      insert into payments_off_results values ('b', 'FAIL ' || sqlerrm);
      raise notice 'FAIL b: %', sqlerrm;
    end if;
end $$;

select set_config('creahive.campaign_fn', 'on', true);
insert into public.campaign_creators (
  campaign_id, creator_id, status, agreed_pay_paise, status_changed_at
)
select campaign_id, creator_id, 'approved', 50000, now()
from payments_off_ids;

-- (c) The campaign chat includes the creator without a funding timestamp.
do $$
begin
  if exists (
    select 1
    from public.chat_members member
    join public.chat_conversations conversation on conversation.id = member.conversation_id
    where conversation.kind = 'group'
      and conversation.campaign_id = (select campaign_id from payments_off_ids)
      and member.user_id = (select creator_id from payments_off_ids)
  ) then
    insert into payments_off_results values ('c', 'PASS creator joined the live campaign chat');
    raise notice 'PASS c: creator joined the live campaign chat';
  else
    insert into payments_off_results values ('c', 'FAIL campaign chat did not open');
    raise notice 'FAIL c: campaign chat did not open';
  end if;
end $$;

-- (d) A creator cannot mark the campaign paid.
do $$
begin
  perform set_config('request.jwt.claim.sub', (select creator_id::text from payments_off_ids), true);
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', (select creator_id from payments_off_ids))::text,
    true
  );
  perform public.brand_mark_creator_paid(
    (select campaign_id from payments_off_ids),
    (select creator_id from payments_off_ids),
    'creator attempt'
  );
  insert into payments_off_results values ('d', 'FAIL creator marked the campaign paid');
  raise notice 'FAIL d: creator marked the campaign paid';
exception
  when others then
    if sqlerrm = 'You can only mark payment on your own campaign.'
       and exists (
         select 1 from public.campaign_creators
         where creator_id = (select creator_id from payments_off_ids)
           and status = 'approved'
           and payment_marked_at is null
       ) then
      insert into payments_off_results values ('d', 'PASS ' || sqlerrm);
      raise notice 'PASS d: %', sqlerrm;
    else
      insert into payments_off_results values ('d', 'FAIL ' || sqlerrm);
      raise notice 'FAIL d: %', sqlerrm;
    end if;
end $$;

select set_config('request.jwt.claim.sub', (select brand_id::text from payments_off_ids), true);
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select brand_id from payments_off_ids))::text,
  true
);
select public.brand_mark_creator_paid(
  (select campaign_id from payments_off_ids),
  (select creator_id from payments_off_ids),
  'first note'
);
select public.brand_mark_creator_paid(
  (select campaign_id from payments_off_ids),
  (select creator_id from payments_off_ids),
  'second note'
);

-- (e) Marking paid twice keeps the first note and does not set status to paid.
do $$
declare
  row public.campaign_creators%rowtype;
begin
  select * into row
  from public.campaign_creators
  where creator_id = (select creator_id from payments_off_ids);
  if row.status = 'approved' and row.payment_note = 'first note' and row.payment_marked_at is not null then
    insert into payments_off_results values ('e', 'PASS second mark left the first note');
    raise notice 'PASS e: second mark left the first note';
  else
    insert into payments_off_results values ('e', 'FAIL status ' || row.status || ' note ' || coalesce(row.payment_note, 'none'));
    raise notice 'FAIL e: status % note %', row.status, row.payment_note;
  end if;
end $$;

-- (f) The brand cannot confirm receipt. Only the creator can, and that is a different function.
do $$
begin
  perform public.creator_confirm_payment((select campaign_id from payments_off_ids));
  insert into payments_off_results values ('f', 'FAIL brand confirmed receipt');
  raise notice 'FAIL f: brand confirmed receipt';
exception
  when others then
    if sqlerrm = 'You can only confirm a payment sent to you.'
       and exists (
         select 1 from public.campaign_creators
         where creator_id = (select creator_id from payments_off_ids)
           and status = 'approved'
       ) then
      insert into payments_off_results values ('f', 'PASS ' || sqlerrm);
      raise notice 'PASS f: %', sqlerrm;
    else
      insert into payments_off_results values ('f', 'FAIL ' || sqlerrm);
      raise notice 'FAIL f: %', sqlerrm;
    end if;
end $$;

-- The on-state still waits for funding. This campaign is separate from the live one above.
update public.app_settings set payments_enabled = true where singleton;

insert into public.campaigns (
  brand_id, title, brief, deliverables, usage_rights, product_provided,
  pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages,
  apply_deadline, content_due_days, revision_rounds, review_window_days
)
select brand_id, 'Funded later', 'A short brief for the payments on test.',
       'One 30 second video', 'organic_only', false,
       50000, 1, 10000, array['beauty'], array['hindi'],
       now() + interval '7 days', 7, 2, 5
from payments_off_ids;

update payments_off_ids
  set second_id = (
    select id from public.campaigns
    where title = 'Funded later'
      and brand_id = (select brand_id from payments_off_ids)
  );

select public.publish_campaign((select second_id from payments_off_ids));

do $$
declare
  row public.campaigns%rowtype;
begin
  select * into row from public.campaigns where id = (select second_id from payments_off_ids);
  if row.status = 'awaiting_funding' and row.funded_at is null then
    insert into payments_off_results values ('g', 'PASS payments on still waits for funding');
    raise notice 'PASS g: payments on still waits for funding';
  else
    insert into payments_off_results values ('g', 'FAIL status ' || row.status);
    raise notice 'FAIL g: status %', row.status;
  end if;
end $$;

update public.app_settings set payments_enabled = false where singleton;

select step, detail from payments_off_results order by step;

rollback;
