-- Signup role lives in profiles, never in a check the user can edit later.
-- Admin is never accepted from signup metadata.
-- Table must exist before is_admin(), because language sql checks the relation at create time.

do $$ begin
  create type public.user_role as enum ('creator', 'brand', 'admin');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.profiles force row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := new.raw_user_meta_data->>'role';
  assigned public.user_role := 'creator';
begin
  if requested = 'brand' then
    assigned := 'brand';
  end if;
  insert into public.profiles (id, role) values (new.id, assigned);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Google cannot send a role until the session exists.
-- A brand/creator correction is accepted only during the first 15 minutes.
create or replace function public.sync_signup_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := new.raw_user_meta_data->>'role';
begin
  if requested in ('brand', 'creator')
     and new.created_at > now() - interval '15 minutes' then
    update public.profiles
      set role = requested::public.user_role
      where id = new.id;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_role_sync on auth.users;
create trigger on_auth_user_role_sync
  after update of raw_user_meta_data on auth.users
  for each row execute function public.sync_signup_role();
