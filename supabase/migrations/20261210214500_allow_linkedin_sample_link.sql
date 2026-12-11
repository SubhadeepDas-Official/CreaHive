-- LinkedIn is now an allowed sample link, with the other profile boxes.
-- Messaging apps stay blocked.

create or replace function public.is_public_portfolio_link(link text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select link ~ '^https://[^[:space:]]+$'
    and link !~* 'https://([^/@]*\.)?(tiktok\.com|t\.me|telegram\.me|wa\.me|whatsapp\.com|snapchat\.com)(/|$)';
$$;

revoke all on function public.is_public_portfolio_link(text) from public, anon;
grant execute on function public.is_public_portfolio_link(text) to authenticated;
