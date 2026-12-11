-- Brand stage, founding year, and location on the public brand profile.
-- The columns are nullable so rows saved before this change still load.
-- The form requires them. A new save writes all four.
-- Drop the previous save function first. CREATE OR REPLACE cannot change its argument list.
-- Do not edit the already-applied brand migrations.

alter table public.brand_profiles
  add column brand_stage text,
  add column founded_year integer,
  add column city text,
  add column state text;

alter table public.brand_profiles
  add constraint brand_profiles_brand_stage_check
    check (brand_stage in ('just_launching', 'growing', 'established')),
  add constraint brand_profiles_founded_year_check
    check (founded_year between 1900 and 2100),
  add constraint brand_profiles_city_check
    check (char_length(city) between 2 and 80),
  add constraint brand_profiles_state_check
    check (state = any (public.profile_state_ids()));

-- Same row rules as the other brand columns: any logged-in user can read them,
-- and only the owning brand can write them. onboarding_completed stays off this list.
grant insert (brand_stage, founded_year, city, state)
  on public.brand_profiles to authenticated;
grant update (brand_stage, founded_year, city, state)
  on public.brand_profiles to authenticated;

drop function public.complete_brand_onboarding(
  text, text, text, text, text[], text[], boolean, text
);

create function public.complete_brand_onboarding(
  brand_name text,
  logo_url text,
  description text,
  category text,
  content_types text[],
  preferred_languages text[],
  ships_products boolean,
  brand_stage text,
  founded_year integer,
  city text,
  state text,
  website_or_instagram text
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
  logo_prefix text;
  logo_file text;
begin
  if uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = uid
      and role = 'brand'
  ) then
    raise exception 'not_brand' using errcode = '42501';
  end if;

  -- The logo must live on this project, in this user's logos folder.
  origin := regexp_replace(coalesce((select auth.jwt() ->> 'iss'), ''), '/auth/v1/?$', '');
  logo_prefix := origin || '/storage/v1/object/public/logos/' || uid::text || '/';
  logo_file := substr(logo_url, length(logo_prefix) + 1);
  if origin !~ '^https://[A-Za-z0-9.-]+$'
    or char_length(logo_url) > 500
    or left(logo_url, length(logo_prefix)) is distinct from logo_prefix
    or logo_file !~ '^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$'
  then
    raise exception 'invalid_logo' using errcode = '22023';
  end if;

  insert into public.brand_profiles (
    user_id,
    brand_name,
    logo_url,
    description,
    category,
    content_types,
    preferred_languages,
    ships_products,
    brand_stage,
    founded_year,
    city,
    state,
    onboarding_completed
  )
  values (
    uid,
    brand_name,
    logo_url,
    description,
    category,
    content_types,
    preferred_languages,
    ships_products,
    brand_stage,
    founded_year,
    city,
    state,
    true
  )
  on conflict (user_id) do update
    set brand_name = excluded.brand_name,
        logo_url = excluded.logo_url,
        description = excluded.description,
        category = excluded.category,
        content_types = excluded.content_types,
        preferred_languages = excluded.preferred_languages,
        ships_products = excluded.ships_products,
        brand_stage = excluded.brand_stage,
        founded_year = excluded.founded_year,
        city = excluded.city,
        state = excluded.state,
        onboarding_completed = true;

  insert into public.brand_private (user_id, website_or_instagram)
  values (uid, website_or_instagram)
  on conflict (user_id) do update
    set website_or_instagram = excluded.website_or_instagram;
end $$;

revoke all on function public.complete_brand_onboarding(
  text, text, text, text, text[], text[], boolean, text, integer, text, text, text
) from public, anon;

grant execute on function public.complete_brand_onboarding(
  text, text, text, text, text[], text[], boolean, text, integer, text, text, text
) to authenticated;
