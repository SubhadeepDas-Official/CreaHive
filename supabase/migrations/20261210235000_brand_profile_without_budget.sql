-- A brand profile does not store a budget. Budget is asked when a campaign is created.
-- Drop the column, then replace the save function so it no longer asks for one.
-- Do not edit the already-applied brand onboarding migration.

alter table public.brand_profiles
  drop column budget_range;

drop function public.complete_brand_onboarding(
  text, text, text, text, text[], text, text[], boolean, text
);

create function public.complete_brand_onboarding(
  brand_name text,
  logo_url text,
  description text,
  category text,
  content_types text[],
  preferred_languages text[],
  ships_products boolean,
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
        onboarding_completed = true;

  insert into public.brand_private (user_id, website_or_instagram)
  values (uid, website_or_instagram)
  on conflict (user_id) do update
    set website_or_instagram = excluded.website_or_instagram;
end $$;

revoke all on function public.complete_brand_onboarding(
  text, text, text, text, text[], text[], boolean, text
) from public, anon;

grant execute on function public.complete_brand_onboarding(
  text, text, text, text, text[], text[], boolean, text
) to authenticated;
