-- Public brand logos, and the one function that finishes brand onboarding.
-- Same image rules as avatars: jpeg, png, webp, 2 MB, own folder only.
-- The signed-in brand cannot set onboarding_completed or is_verified, so this
-- function runs as the database owner and checks the caller first.
-- Do not edit the already-applied onboarding or avatar migrations.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists logos_public_read on storage.objects;
create policy logos_public_read
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'logos');

drop policy if exists logos_insert_own on storage.objects;
create policy logos_insert_own
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and storage.extension(name) in ('jpg', 'jpeg', 'png', 'webp')
  );

drop policy if exists logos_update_own on storage.objects;
create policy logos_update_own
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists logos_delete_own on storage.objects;
create policy logos_delete_own
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create or replace function public.complete_brand_onboarding(
  brand_name text,
  logo_url text,
  description text,
  category text,
  content_types text[],
  budget_range text,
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
    budget_range,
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
    budget_range,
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
        budget_range = excluded.budget_range,
        preferred_languages = excluded.preferred_languages,
        ships_products = excluded.ships_products,
        onboarding_completed = true;

  insert into public.brand_private (user_id, website_or_instagram)
  values (uid, website_or_instagram)
  on conflict (user_id) do update
    set website_or_instagram = excluded.website_or_instagram;
end $$;

revoke all on function public.complete_brand_onboarding(
  text, text, text, text, text[], text, text[], boolean, text
) from public, anon;

grant execute on function public.complete_brand_onboarding(
  text, text, text, text, text[], text, text[], boolean, text
) to authenticated;
