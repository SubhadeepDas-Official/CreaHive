-- Sign in with Google creates a user if one does not exist.
-- The login button must not keep that new user. Signup still creates the account.
-- This function deletes only the caller, and only a Google-only account
-- that was created a few seconds ago and has no creator or brand profile yet.

create or replace function public.cancel_accidental_google_signup()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  created timestamptz;
  signed_in timestamptz;
  google_only boolean;
begin
  if uid is null then
    return false;
  end if;

  select u.created_at, u.last_sign_in_at
    into created, signed_in
  from auth.users u
  where u.id = uid;

  if created is null or created < now() - interval '2 minutes' then
    return false;
  end if;

  if signed_in is not null and signed_in - created >= interval '15 seconds' then
    return false;
  end if;

  select not exists (
    select 1
    from auth.identities i
    where i.user_id = uid
      and i.provider <> 'google'
  )
    into google_only;

  if not google_only then
    return false;
  end if;

  if exists (select 1 from public.creator_profiles where user_id = uid)
     or exists (select 1 from public.brand_profiles where user_id = uid) then
    return false;
  end if;

  delete from auth.users where id = uid;
  return true;
end $$;

revoke all on function public.cancel_accidental_google_signup() from public, anon;
grant execute on function public.cancel_accidental_google_signup() to authenticated;
