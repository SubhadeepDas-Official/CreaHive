-- Paste this after supabase/migrations/20261217031000_delivery_size_policy.sql.
-- It only reads. It rolls back. The last grid is the result. Every detail should start with PASS.

begin;

create temp table delivery_limit_results (step text, detail text);
alter table delivery_limit_results enable row level security;

do $$
declare
  lim bigint;
begin
  select file_size_limit into lim from storage.buckets where id = 'deliverables';
  if lim = 104857600 then
    insert into delivery_limit_results values ('a', 'PASS deliverables bucket limit is 100 MB');
  else
    insert into delivery_limit_results values ('a', 'FAIL deliverables limit is ' || coalesce(lim::text, 'missing'));
  end if;
end $$;

do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'deliverables_max_100mb'
  ) then
    insert into delivery_limit_results values ('b', 'PASS restrictive 100 MB policy exists');
  else
    insert into delivery_limit_results values ('b', 'FAIL restrictive 100 MB policy is missing');
  end if;
end $$;

select step, detail from delivery_limit_results order by step;

rollback;
