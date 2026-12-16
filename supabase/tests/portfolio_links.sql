-- Paste this after supabase/migrations/20261217030000_block_social_portfolio_links.sql.
-- It rolls back. Every notice should start with PASS.

begin;

create temp table portfolio_link_results (step text, detail text);
alter table portfolio_link_results enable row level security;

do $$
begin
  if public.is_public_portfolio_link('https://drive.google.com/file/d/abc')
     and public.is_public_portfolio_link('https://www.dropbox.com/s/abc')
     and not public.is_public_portfolio_link('https://www.instagram.com/creator')
     and not public.is_public_portfolio_link('https://youtu.be/abc')
     and not public.is_public_portfolio_link('https://m.youtube.com/watch?v=abc')
     and not public.is_public_portfolio_link('https://www.linkedin.com/in/someone')
     and not public.is_public_portfolio_link('https://facebook.com/brand')
     and not public.is_public_portfolio_link('https://fb.com/brand')
     and not public.is_public_portfolio_link('https://x.com/brand')
     and not public.is_public_portfolio_link('https://twitter.com/brand')
     and not public.is_public_portfolio_link('https://www.tiktok.com/@brand')
     and not public.is_public_portfolio_link('https://snapchat.com/add/brand')
     and not public.is_public_portfolio_link('https://www.threads.net/@brand')
  then
    insert into portfolio_link_results values ('a', 'PASS social hosts are rejected and file hosts are allowed');
    raise notice 'PASS a: social hosts are rejected and file hosts are allowed';
  else
    insert into portfolio_link_results values ('a', 'FAIL host check');
    raise notice 'FAIL a: host check';
  end if;
end $$;

do $$
declare
  creator uuid := gen_random_uuid();
begin
  insert into auth.users (
    id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) values (
    creator, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
    'portfolio-links@example.com', '{"provider":"email","providers":["email"]}'::jsonb,
    '{"role":"creator"}'::jsonb, now(), now()
  );
  insert into public.creator_profiles (
    user_id, display_name, photo_url, bio, city, state, languages, niches, content_formats,
    portfolio_links, starting_price_paise, turnaround_days, instagram_followers, open_to_barter, onboarding_completed
  ) values (
    creator, 'Link Creator', 'https://example.com/a.jpg', 'Samples.',
    'Mumbai', 'maharashtra', array['hindi'], array['beauty'], array['review'],
    array['https://drive.google.com/file/d/abc'], 50000, 7, 1000, false, true
  );
  update public.creator_profiles
    set portfolio_links = array['https://www.instagram.com/creator']
    where user_id = creator;
  insert into portfolio_link_results values ('b', 'FAIL social link was saved');
  raise notice 'FAIL b: social link was saved';
exception
  when check_violation then
    insert into portfolio_link_results values ('b', 'PASS social link rejected by the check');
    raise notice 'PASS b: social link rejected by the check';
end $$;

select step, detail from portfolio_link_results order by step;

rollback;
