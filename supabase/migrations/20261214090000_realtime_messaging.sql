-- REVIEW REQUIRED: prepared only; do not apply until the owner approves.
-- Chat is separate from the older reference-only conversations/messages design.
begin;
do $$ begin
  if to_regclass('public.campaigns') is null or to_regclass('public.campaign_creators') is null or to_regclass('public.creator_profiles') is null or to_regclass('public.brand_profiles') is null then
    raise exception 'Apply the existing onboarding and campaign migrations before messaging.';
  end if;
end $$;

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('group','private')),
  campaign_id uuid references public.campaigns(id) on delete cascade,
  brand_id uuid not null references public.brand_profiles(user_id) on delete cascade,
  creator_id uuid references public.creator_profiles(user_id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'group' and campaign_id is not null and creator_id is null) or (kind = 'private' and campaign_id is null and creator_id is not null))
);
create unique index chat_campaign_group on public.chat_conversations(campaign_id) where kind = 'group';
create unique index chat_private_pair on public.chat_conversations(brand_id, creator_id) where kind = 'private';
create table public.chat_members (
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_seq bigint not null default 0 check (last_read_seq >= 0),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index chat_members_user on public.chat_members(user_id, conversation_id);
create table public.chat_messages (
  id uuid primary key,
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) <= 1000),
  seq bigint generated always as identity unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index chat_messages_thread on public.chat_messages(conversation_id, seq desc);
create table public.chat_uploads (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  message_id uuid references public.chat_messages(id) on delete cascade,
  path text not null unique,
  name text not null check (char_length(name) between 1 and 120),
  mime text not null,
  kind text not null check (kind in ('document','image','audio')),
  bytes integer not null check (bytes between 1 and 10485760),
  status text not null default 'pending' check (status in ('pending','verifying','ready','attached','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index chat_uploads_message on public.chat_uploads(message_id);
create index chat_uploads_owner on public.chat_uploads(uploader_id, created_at desc);
create table public.chat_reactions (
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  active boolean not null default true,
  emoji text not null check (emoji in ('❤️','👍','🙌','😊','🎉','🔥','👏','✅','🙏','👀','😂','🚀')),
  primary key (message_id, user_id, emoji)
);
create table public.chat_preferences (
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  starred boolean not null default false,
  muted boolean not null default false,
  primary key(conversation_id,user_id)
);
create index chat_preferences_user on public.chat_preferences(user_id);
create table public.chat_rate_limits (
  user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  window_start timestamptz not null default now(),
  count integer not null default 1,
  primary key(user_id,action)
);

create index chat_conversations_brand on public.chat_conversations(brand_id);
create index chat_conversations_creator on public.chat_conversations(creator_id);
create index chat_conversations_campaign on public.chat_conversations(campaign_id);
create index chat_messages_sender on public.chat_messages(sender_id);
create index chat_uploads_conversation on public.chat_uploads(conversation_id);
create index chat_reactions_user on public.chat_reactions(user_id);

-- Stable membership helper avoids recursive policies on chat_members.
create function public.chat_is_member(thread uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.chat_members where conversation_id = thread and user_id = (select auth.uid()));
$$;
revoke all on function public.chat_is_member(uuid) from public, anon;
grant execute on function public.chat_is_member(uuid) to authenticated;

do $$ declare t text; begin
  foreach t in array array['chat_conversations','chat_members','chat_messages','chat_uploads','chat_reactions','chat_preferences','chat_rate_limits'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('alter table public.%I force row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated, service_role',t);
    execute format('grant select,insert,update,delete on table public.%I to service_role',t);
    execute format('create trigger chat_touch_updated_at before update on public.%I for each row execute function public.set_updated_at()',t);
  end loop;
end $$;
grant usage, select on sequence public.chat_messages_seq_seq to service_role;
grant select on public.chat_conversations, public.chat_members, public.chat_messages, public.chat_preferences, public.chat_reactions to authenticated;
-- Storage paths and pending uploads never leave server-only services.
create policy chat_conversation_read on public.chat_conversations for select to authenticated using (public.chat_is_member(id));
create policy chat_member_read on public.chat_members for select to authenticated using (public.chat_is_member(conversation_id));
create policy chat_message_read on public.chat_messages for select to authenticated using (public.chat_is_member(conversation_id));
create policy chat_preference_read on public.chat_preferences for select to authenticated using (user_id = (select auth.uid()) and public.chat_is_member(conversation_id));
create policy chat_reaction_read on public.chat_reactions for select to authenticated using (exists(select 1 from public.chat_messages m where m.id = message_id and public.chat_is_member(m.conversation_id)));

-- Read-only, session-scoped aggregation. No global cache of private inbox data.
create function public.chat_inbox_stats()
returns table(conversation_id uuid, unread bigint, preview text, latest_seq bigint)
language sql stable security definer set search_path = '' as $$
  select cm.conversation_id,
    (select count(*) from public.chat_messages m where m.conversation_id = cm.conversation_id and m.sender_id <> (select auth.uid()) and m.seq > cm.last_read_seq),
    coalesce((select case when m.body = '' then 'Attachment' else m.body end from public.chat_messages m where m.conversation_id = cm.conversation_id order by m.seq desc limit 1),'Start the conversation'),
    coalesce((select max(m.seq) from public.chat_messages m where m.conversation_id = cm.conversation_id),0)
  from public.chat_members cm where cm.user_id = (select auth.uid());
$$;
revoke all on function public.chat_inbox_stats() from public, anon;
grant execute on function public.chat_inbox_stats() to authenticated;

-- All mutation RPCs below are service-role-only. The server verifies getUser(),
-- verified email and DB role first; actor IDs never come from browser input.
create function public.chat_check_rate(actor uuid, operation text, maximum integer, seconds integer) returns void
language plpgsql security definer set search_path = '' as $$
declare hits integer;
begin
  insert into public.chat_rate_limits(user_id,action) values(actor,operation)
  on conflict(user_id,action) do update set
    count = case when chat_rate_limits.window_start < now() - make_interval(secs => seconds) then 1 else chat_rate_limits.count + 1 end,
    window_start = case when chat_rate_limits.window_start < now() - make_interval(secs => seconds) then now() else chat_rate_limits.window_start end
  returning count into hits;
  if hits > maximum then raise exception 'chat_rate_limited'; end if;
end $$;

create function public.chat_send(actor uuid, thread uuid, client_id uuid, content text, uploads uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare saved public.chat_messages; upload_count integer;
begin
  if not exists(select 1 from public.chat_members where conversation_id = thread and user_id = actor) then raise exception 'chat_forbidden'; end if;
  -- Serialise retries before checking idempotency and consuming attachments.
  perform pg_advisory_xact_lock(hashtextextended(client_id::text, 0));
  select * into saved from public.chat_messages where id = client_id;
  if found then
    if saved.sender_id <> actor or saved.conversation_id <> thread or saved.body <> content then raise exception 'chat_conflict'; end if;
    return saved.id;
  end if;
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

create function public.chat_mark_read(actor uuid, thread uuid, seen_seq bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.chat_members where conversation_id = thread and user_id = actor) then raise exception 'chat_forbidden'; end if;
  update public.chat_members set last_read_seq = greatest(last_read_seq, least(seen_seq, coalesce((select max(seq) from public.chat_messages where conversation_id = thread),0))) where conversation_id = thread and user_id = actor;
end $$;

create function public.chat_toggle_reaction(actor uuid, message uuid, reaction text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.chat_messages m join public.chat_members cm on cm.conversation_id = m.conversation_id where m.id = message and cm.user_id = actor) then raise exception 'chat_forbidden'; end if;
  perform public.chat_check_rate(actor,'reaction',60,60);
  perform pg_advisory_xact_lock(hashtextextended(actor::text || message::text || reaction,0));
  insert into public.chat_reactions(message_id,user_id,emoji) values(message,actor,reaction)
  on conflict(message_id,user_id,emoji) do update set active = not chat_reactions.active;
end $$;

create function public.chat_start_private(actor uuid, creator uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare thread uuid;
begin
  if not exists(select 1 from public.brand_profiles where user_id = actor and onboarding_completed) or not exists(select 1 from public.creator_profiles where user_id = creator and onboarding_completed) then raise exception 'chat_forbidden'; end if;
  perform public.chat_check_rate(actor,'private',20,3600);
  insert into public.chat_conversations(kind,brand_id,creator_id,title) values('private',actor,creator,'Private conversation')
  on conflict(brand_id,creator_id) where kind = 'private' do update set brand_id = excluded.brand_id returning id into thread;
  insert into public.chat_members(conversation_id,user_id) values(thread,actor),(thread,creator) on conflict do nothing;
  return thread;
end $$;

-- Group membership follows actual campaign membership, never mock creator IDs.
create function public.chat_sync_campaign(campaign uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.campaigns; thread uuid;
begin
  select * into c from public.campaigns where id = campaign;
  if not found or c.funded_at is null or c.status not in ('live','closed','completed') then return; end if;
  insert into public.chat_conversations(kind,campaign_id,brand_id,title) values('group',c.id,c.brand_id,c.title)
  on conflict(campaign_id) where kind = 'group' do update set title = excluded.title returning id into thread;
  insert into public.chat_members(conversation_id,user_id) values(thread,c.brand_id) on conflict do nothing;
  insert into public.chat_members(conversation_id,user_id)
    select thread,creator_id from public.campaign_creators where campaign_id = campaign and status in ('accepted','submitted','revision_requested','approved','paid') on conflict do nothing;
  delete from public.chat_members cm where cm.conversation_id = thread and cm.user_id <> c.brand_id and not exists(select 1 from public.campaign_creators cc where cc.campaign_id = campaign and cc.creator_id = cm.user_id and cc.status in ('accepted','submitted','revision_requested','approved','paid'));
end $$;
create function public.chat_campaign_trigger() returns trigger
language plpgsql security definer set search_path = '' as $$
begin perform public.chat_sync_campaign(new.id); return new; end $$;
create function public.chat_membership_trigger() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then perform public.chat_sync_campaign(old.campaign_id); return old; end if;
  perform public.chat_sync_campaign(new.campaign_id); return new;
end $$;
create trigger chat_after_campaign after insert or update of status,funded_at,title on public.campaigns for each row execute function public.chat_campaign_trigger();
create trigger chat_after_membership after insert or update or delete on public.campaign_creators for each row execute function public.chat_membership_trigger();

do $$ declare signature text; begin
  foreach signature in array array['chat_check_rate(uuid,text,integer,integer)','chat_send(uuid,uuid,uuid,text,uuid[])','chat_mark_read(uuid,uuid,bigint)','chat_toggle_reaction(uuid,uuid,text)','chat_start_private(uuid,uuid)','chat_sync_campaign(uuid)','chat_campaign_trigger()','chat_membership_trigger()'] loop
    execute 'revoke all on function public.' || signature || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || signature || ' to service_role';
  end loop;
end $$;

-- Search is session-scoped and includes attachment names without exposing paths.
create function public.chat_search(thread uuid, term text)
returns setof public.chat_messages
language sql stable security definer set search_path = '' as $$
  select m.* from public.chat_messages m
  where public.chat_is_member(thread) and m.conversation_id = thread
    and char_length(term) between 1 and 100
    and (strpos(lower(m.body),lower(term)) > 0 or exists(select 1 from public.chat_uploads u where u.message_id = m.id and u.status = 'attached' and strpos(lower(u.name),lower(term)) > 0))
  order by m.seq desc limit 50;
$$;
revoke all on function public.chat_search(uuid,text) from public,anon;
grant execute on function public.chat_search(uuid,text) to authenticated;

create function public.chat_global_search(term text)
returns table(conversation_id uuid, preview text)
language sql stable security definer set search_path = '' as $$
  select hits.conversation_id, hits.preview from (
    select distinct on (m.conversation_id) m.conversation_id,
      case when m.body = '' then 'Matching attachment' else left(m.body,180) end as preview, m.seq
    from public.chat_messages m join public.chat_members cm on cm.conversation_id = m.conversation_id
    where cm.user_id = (select auth.uid()) and char_length(term) between 1 and 100
      and (strpos(lower(m.body),lower(term)) > 0 or exists(select 1 from public.chat_uploads u where u.message_id = m.id and u.status = 'attached' and strpos(lower(u.name),lower(term)) > 0))
    order by m.conversation_id,m.seq desc
  ) hits order by hits.seq desc limit 100;
$$;
revoke all on function public.chat_global_search(text) from public,anon;
grant execute on function public.chat_global_search(text) to authenticated;

-- Presence channels contain account IDs only. Chat content never uses Broadcast.
create function public.chat_presence_allowed(topic text) returns boolean
language sql stable set search_path = '' as $$
  select case when topic ~ '^chat-presence:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then public.chat_is_member(substring(topic from 15)::uuid) else false end;
$$;
revoke all on function public.chat_presence_allowed(text) from public,anon;
grant execute on function public.chat_presence_allowed(text) to authenticated;
create policy chat_presence_read on realtime.messages for select to authenticated
  using (extension = 'presence' and public.chat_presence_allowed((select realtime.topic())));
create policy chat_presence_write on realtime.messages for insert to authenticated
  with check (extension = 'presence' and public.chat_presence_allowed((select realtime.topic())));

-- Only signed server-issued tokens can upload or download from this private bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('chat-attachments','chat-attachments',false,10485760,array['application/pdf','text/plain','image/jpeg','image/png','image/webp','audio/mpeg','audio/wav','audio/ogg','audio/webm','audio/mp4']);
-- Do not add authenticated/public policies to this bucket.

do $$ declare t text; begin
  foreach t in array array['chat_conversations','chat_members','chat_messages','chat_reactions','chat_preferences'] loop
    if not exists(select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I',t);
    end if;
  end loop;
end $$;
-- Backfill groups for already launched real campaigns; no new accounts/campaigns.
select public.chat_sync_campaign(id) from public.campaigns where funded_at is not null and status in ('live','closed','completed');
commit;
