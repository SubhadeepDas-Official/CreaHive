-- One sample link is enough. Five is still the most.

create or replace function public.is_valid_portfolio_links(links text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select links is not null
    and cardinality(links) between 1 and 5
    and cardinality(links) = (select count(distinct value) from unnest(links) as value)
    and not exists (
      select 1
      from unnest(links) as link
      where not public.is_public_portfolio_link(link)
    );
$$;

revoke all on function public.is_valid_portfolio_links(text[]) from public, anon;
grant execute on function public.is_valid_portfolio_links(text[]) to authenticated;
