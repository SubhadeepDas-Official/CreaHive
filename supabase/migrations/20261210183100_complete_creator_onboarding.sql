-- One transaction that writes both creator rows and marks onboarding finished.
-- The signed-in user cannot set onboarding_completed themselves, so this function
-- runs as the database owner and checks the caller first.
-- Do not edit the already-applied onboarding profiles migration.

create or replace function public.complete_creator_onboarding(
  display_name text,
  photo_url text,
  bio text,
  city text,
  state text,
  languages text[],
  niches text[],
  content_formats text[],
  portfolio_links text[],
  starting_price_paise integer,
  turnaround_days integer,
  instagram_followers integer,
  open_to_barter boolean,
  instagram_handle text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  origin text;
  photo_prefix text;
  photo_file text;
begin
  if uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = uid
      and role = 'creator'
  ) then
    raise exception 'not_creator' using errcode = '42501';
  end if;

  -- The photo must live on this project, in this user's avatars folder.
  origin := regexp_replace(coalesce((select auth.jwt() ->> 'iss'), ''), '/auth/v1/?$', '');
  photo_prefix := origin || '/storage/v1/object/public/avatars/' || uid::text || '/';
  photo_file := substr(photo_url, length(photo_prefix) + 1);
  if origin !~ '^https://[A-Za-z0-9.-]+$'
    or char_length(photo_url) > 500
    or left(photo_url, length(photo_prefix)) is distinct from photo_prefix
    or photo_file !~ '^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$'
  then
    raise exception 'invalid_photo' using errcode = '22023';
  end if;

  insert into public.creator_profiles (
    user_id,
    display_name,
    photo_url,
    bio,
    city,
    state,
    languages,
    niches,
    content_formats,
    portfolio_links,
    starting_price_paise,
    turnaround_days,
    instagram_followers,
    open_to_barter,
    onboarding_completed
  )
  values (
    uid,
    display_name,
    photo_url,
    bio,
    city,
    state,
    languages,
    niches,
    content_formats,
    portfolio_links,
    starting_price_paise,
    turnaround_days,
    instagram_followers,
    open_to_barter,
    true
  )
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        photo_url = excluded.photo_url,
        bio = excluded.bio,
        city = excluded.city,
        state = excluded.state,
        languages = excluded.languages,
        niches = excluded.niches,
        content_formats = excluded.content_formats,
        portfolio_links = excluded.portfolio_links,
        starting_price_paise = excluded.starting_price_paise,
        turnaround_days = excluded.turnaround_days,
        instagram_followers = excluded.instagram_followers,
        open_to_barter = excluded.open_to_barter,
        onboarding_completed = true;

  insert into public.creator_private (user_id, instagram_handle)
  values (uid, instagram_handle)
  on conflict (user_id) do update
    set instagram_handle = excluded.instagram_handle;
end $$;

revoke all on function public.complete_creator_onboarding(
  text, text, text, text, text, text[], text[], text[], text[], integer, integer, integer, boolean, text
) from public, anon;

grant execute on function public.complete_creator_onboarding(
  text, text, text, text, text, text[], text[], text[], text[], integer, integer, integer, boolean, text
) to authenticated;
