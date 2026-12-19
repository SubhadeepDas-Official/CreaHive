-- The signed-in user hears inserts and read updates for their own notices.
-- Replica identity full lets Realtime filter those updates by user_id.

alter table public.notifications replica identity full;

do $$ begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
