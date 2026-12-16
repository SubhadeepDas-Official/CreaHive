-- REVIEW REQUIRED: additive personal inbox controls. Do not run until approved.
-- Prerequisite: 20261214090000_realtime_messaging.sql.
-- Clear/delete hide only the actor's existing history; no message, file or membership is deleted.
-- Private blocking is enforced transactionally for both send directions. Existing history stays visible.
begin;

alter table public.chat_preferences
  add column pinned boolean not null default false,
  add column archived boolean not null default false,
  add column blocked boolean not null default false,
  add column manually_unread boolean not null default false,
  add column cleared_through_seq bigint not null default 0 check (cleared_through_seq >= 0),
  add column deleted boolean not null default false;

-- Existing forced RLS and no-client-write grants remain in force.
create function public.chat_visible_seq(thread uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.cleared_through_seq from public.chat_preferences p
    where p.conversation_id = thread and p.user_id = (select auth.uid())),0);
$$;
revoke all on function public.chat_visible_seq(uuid) from public, anon;
grant execute on function public.chat_visible_seq(uuid) to authenticated;
alter policy chat_message_read on public.chat_messages
  using (public.chat_is_member(conversation_id) and seq > public.chat_visible_seq(conversation_id));

create function public.chat_update_inbox(actor uuid, thread uuid, command text) returns void
language plpgsql security definer set search_path = '' as $$
declare latest bigint; private_thread boolean;
begin
  if not exists(select 1 from public.chat_members where conversation_id = thread and user_id = actor) then raise exception 'chat_forbidden'; end if;
  if command not in ('mark_unread','mark_read','archive','unarchive','pin','unpin','block','unblock','clear','delete') then raise exception 'chat_invalid'; end if;
  perform public.chat_check_rate(actor,'inbox',60,60);
  perform pg_advisory_xact_lock(hashtextextended(thread::text, 0));
  select kind = 'private' into private_thread from public.chat_conversations where id = thread;
  if command in ('block','unblock') and not private_thread then raise exception 'chat_invalid'; end if;
  select coalesce(max(seq),0) into latest from public.chat_messages where conversation_id = thread;
  insert into public.chat_preferences(conversation_id,user_id) values(thread,actor) on conflict do nothing;
  update public.chat_preferences set
    pinned = case when command = 'pin' then true when command in ('unpin','delete') then false else pinned end,
    archived = case when command = 'archive' then true when command in ('unarchive','delete') then false else archived end,
    blocked = case when command = 'block' then true when command = 'unblock' then false else blocked end,
    manually_unread = case when command = 'mark_unread' then true when command in ('mark_read','clear','delete') then false else manually_unread end,
    cleared_through_seq = case when command in ('clear','delete') then greatest(cleared_through_seq,latest) else cleared_through_seq end,
    deleted = case when command = 'delete' then true when command in ('clear','mark_read') then false else deleted end
  where conversation_id = thread and user_id = actor;
  if command in ('mark_read','clear','delete') then
    update public.chat_members set last_read_seq = greatest(last_read_seq,latest) where conversation_id = thread and user_id = actor;
  end if;
end $$;
revoke all on function public.chat_update_inbox(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.chat_update_inbox(uuid,uuid,text) to service_role;

create or replace function public.chat_mark_read(actor uuid, thread uuid, seen_seq bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.chat_members where conversation_id = thread and user_id = actor) then raise exception 'chat_forbidden'; end if;
  update public.chat_members set last_read_seq = greatest(last_read_seq, least(seen_seq, coalesce((select max(seq) from public.chat_messages where conversation_id = thread),0))) where conversation_id = thread and user_id = actor;
  update public.chat_preferences set manually_unread = false where conversation_id = thread and user_id = actor and manually_unread;
end $$;

create or replace function public.chat_inbox_stats()
returns table(conversation_id uuid, unread bigint, preview text, latest_seq bigint)
language sql stable security definer set search_path = '' as $$
  select cm.conversation_id,
    case when coalesce(p.archived,false) or coalesce(p.blocked,false) or (coalesce(p.deleted,false) and recent.latest <= coalesce(p.cleared_through_seq,0)) then 0
    else greatest(case when coalesce(p.manually_unread,false) then 1 else 0 end,
      (select count(*) from public.chat_messages m where m.conversation_id = cm.conversation_id and m.sender_id <> (select auth.uid()) and m.seq > greatest(cm.last_read_seq,coalesce(p.cleared_through_seq,0)))) end,
    coalesce((select case when m.body = '' then 'Attachment' else m.body end from public.chat_messages m
      where m.conversation_id = cm.conversation_id and m.seq > coalesce(p.cleared_through_seq,0) order by m.seq desc limit 1),'No messages yet'),
    recent.latest
  from public.chat_members cm
  left join public.chat_preferences p on p.conversation_id = cm.conversation_id and p.user_id = cm.user_id
  cross join lateral (select coalesce(max(m.seq),0) latest from public.chat_messages m where m.conversation_id = cm.conversation_id) recent
  where cm.user_id = (select auth.uid());
$$;

create or replace function public.chat_send(actor uuid, thread uuid, client_id uuid, content text, uploads uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare saved public.chat_messages; upload_count integer;
begin
  if not exists(select 1 from public.chat_members where conversation_id = thread and user_id = actor) then raise exception 'chat_forbidden'; end if;
  perform pg_advisory_xact_lock(hashtextextended(thread::text, 0));
  -- Serialise retries before checking idempotency and consuming attachments.
  perform pg_advisory_xact_lock(hashtextextended(client_id::text, 0));
  select * into saved from public.chat_messages where id = client_id;
  if found then
    if saved.sender_id <> actor or saved.conversation_id <> thread or saved.body <> content then raise exception 'chat_conflict'; end if;
    return saved.id;
  end if;
  if exists(select 1 from public.chat_preferences p join public.chat_conversations c on c.id = p.conversation_id
    where p.conversation_id = thread and p.blocked and (p.user_id = actor or c.kind = 'private')) then raise exception 'chat_blocked'; end if;
  if char_length(content) > 1000 or cardinality(uploads) > 3 or (btrim(content) = '' and cardinality(uploads) = 0) then raise exception 'chat_invalid'; end if;
  perform public.chat_check_rate(actor,'send',30,60);
  perform 1 from public.chat_uploads where id = any(uploads) order by id for update;
  select count(*) into upload_count from public.chat_uploads where id = any(uploads) and uploader_id = actor and conversation_id = thread and status = 'ready';
  if upload_count <> cardinality(uploads) then raise exception 'chat_upload_invalid'; end if;
  insert into public.chat_messages(id,conversation_id,sender_id,body) values(client_id,thread,actor,content) returning * into saved;
  update public.chat_uploads set message_id = saved.id, status = 'attached' where id = any(uploads);
  update public.chat_conversations set updated_at = saved.created_at where id = thread;
  return saved.id;
end $$;

create or replace function public.chat_search(thread uuid, term text)
returns setof public.chat_messages
language sql stable security definer set search_path = '' as $$
  select m.* from public.chat_messages m
  where public.chat_is_member(thread) and m.conversation_id = thread and m.seq > public.chat_visible_seq(thread)
    and char_length(term) between 1 and 100
    and (strpos(lower(m.body),lower(term)) > 0 or exists(select 1 from public.chat_uploads u where u.message_id = m.id and u.status = 'attached' and strpos(lower(u.name),lower(term)) > 0))
  order by m.seq desc limit 50;
$$;
revoke all on function public.chat_search(uuid,text) from public,anon;
grant execute on function public.chat_search(uuid,text) to authenticated;

create or replace function public.chat_global_search(term text)
returns table(conversation_id uuid, preview text)
language sql stable security definer set search_path = '' as $$
  select hits.conversation_id, hits.preview from (
    select distinct on (m.conversation_id) m.conversation_id,
      case when m.body = '' then 'Matching attachment' else left(m.body,180) end as preview, m.seq
    from public.chat_messages m join public.chat_members cm on cm.conversation_id = m.conversation_id
    where cm.user_id = (select auth.uid()) and m.seq > public.chat_visible_seq(m.conversation_id) and char_length(term) between 1 and 100
      and (strpos(lower(m.body),lower(term)) > 0 or exists(select 1 from public.chat_uploads u where u.message_id = m.id and u.status = 'attached' and strpos(lower(u.name),lower(term)) > 0))
    order by m.conversation_id,m.seq desc
  ) hits order by hits.seq desc limit 100;
$$;
revoke all on function public.chat_global_search(text) from public,anon;
grant execute on function public.chat_global_search(text) to authenticated;

commit;
