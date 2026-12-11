-- Sample links may now be Instagram, Facebook, X, or YouTube.
-- Messaging apps stay blocked so a public link cannot be a direct chat.

create or replace function public.is_public_portfolio_link(link text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select link ~ '^https://[^[:space:]]+$'
    and link !~* 'https://([^/@]*\.)?(tiktok\.com|t\.me|telegram\.me|wa\.me|whatsapp\.com|linkedin\.com|snapchat\.com)(/|$)';
$$;

revoke all on function public.is_public_portfolio_link(text) from public, anon;
grant execute on function public.is_public_portfolio_link(text) to authenticated;
