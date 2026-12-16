-- Sample links cannot point at a social profile.
-- The host list matches config/blocked-portfolio-hosts.ts. Edit that file, then copy the hosts here.
-- Existing rows are kept. A later migration tells those creators to replace the links.
-- New saves fail the check that already calls is_public_portfolio_link.

create or replace function public.portfolio_link_host(link text)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select lower(split_part(
    regexp_replace(
      split_part(substring(link from 9), '/', 1),
      '^.*@',
      ''
    ),
    ':',
    1
  ));
$$;

revoke all on function public.portfolio_link_host(text) from public, anon;
grant execute on function public.portfolio_link_host(text) to authenticated;

create or replace function public.is_public_portfolio_link(link text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select link ~* '^https://[^[:space:]]+$'
    and public.portfolio_link_host(link) <> ''
    and not exists (
      select 1
      from unnest(array[
        'instagram.com', 'youtube.com', 'youtu.be', 'linkedin.com', 'facebook.com', 'fb.com',
        'x.com', 'twitter.com', 'tiktok.com', 'snapchat.com', 'threads.net'
      ]) as blocked(host)
      where public.portfolio_link_host(link) = blocked.host
         or public.portfolio_link_host(link) like '%.' || blocked.host
    );
$$;

revoke all on function public.is_public_portfolio_link(text) from public, anon;
grant execute on function public.is_public_portfolio_link(text) to authenticated;
