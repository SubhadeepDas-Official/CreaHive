-- Run in a staging Supabase SQL editor AFTER the messaging migration.
-- Temporary synthetic accounts are rolled back. Any failed assertion stops the script.
begin;

do $$
declare t text;
begin
  foreach t in array array['chat_conversations','chat_members','chat_messages','chat_uploads','chat_reactions','chat_preferences','chat_rate_limits'] loop
    if not (select relrowsecurity and relforcerowsecurity from pg_class where oid = ('public.'||t)::regclass) then raise exception 'FAIL RLS: %', t; end if;
    if has_table_privilege('authenticated','public.'||t,'INSERT,UPDATE,DELETE') or has_table_privilege('anon','public.'||t,'SELECT,INSERT,UPDATE,DELETE') then raise exception 'FAIL grants: %', t; end if;
  end loop;
  if has_function_privilege('authenticated','public.chat_send(uuid,uuid,uuid,text,uuid[])','EXECUTE') then raise exception 'FAIL client send RPC grant'; end if;
  if (select public from storage.buckets where id = 'chat-attachments') then raise exception 'FAIL attachment bucket is public'; end if;
  raise notice 'PASS catalog: forced RLS, no client writes, private bucket';
end $$;

create temp table chat_test_ids(brand uuid, creator uuid, outsider uuid, thread uuid, message uuid);
insert into chat_test_ids values(gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),null,gen_random_uuid());
grant select on chat_test_ids to authenticated, anon;
insert into auth.users(id,instance_id,aud,role,email,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
select brand,'00000000-0000-0000-0000-000000000000'::uuid,'authenticated','authenticated','chat-brand-'||brand||'@example.test','{"provider":"email"}'::jsonb,'{"role":"brand"}'::jsonb,now(),now() from chat_test_ids
union all select creator,'00000000-0000-0000-0000-000000000000'::uuid,'authenticated','authenticated','chat-creator-'||creator||'@example.test','{"provider":"email"}'::jsonb,'{"role":"creator"}'::jsonb,now(),now() from chat_test_ids
union all select outsider,'00000000-0000-0000-0000-000000000000'::uuid,'authenticated','authenticated','chat-outsider-'||outsider||'@example.test','{"provider":"email"}'::jsonb,'{"role":"brand"}'::jsonb,now(),now() from chat_test_ids;
insert into public.brand_profiles(user_id,brand_name,logo_url,description,category,content_types,ships_products,onboarding_completed)
select brand,'Chat Brand','https://example.test/logo.png','Messaging SQL test','beauty',array['review'],false,true from chat_test_ids;
insert into public.creator_profiles(user_id,display_name,photo_url,bio,city,state,languages,niches,content_formats,portfolio_links,starting_price_paise,turnaround_days,instagram_followers,open_to_barter,onboarding_completed)
select creator,'Chat Creator','https://example.test/avatar.jpg','Messaging SQL test','Mumbai','maharashtra',array['hindi'],array['beauty'],array['review'],array['https://example.test/sample'],50000,7,12000,false,true from chat_test_ids;
insert into storage.objects(bucket_id,name,metadata) select 'chat-attachments','test/'||message,jsonb_build_object('mimetype','application/pdf') from chat_test_ids;
update chat_test_ids set thread = public.chat_start_private(brand, creator);
select public.chat_send(brand,thread,message,'Hello from the SQL test',array[]::uuid[]) from chat_test_ids;
select public.chat_send(brand,thread,message,'Hello from the SQL test',array[]::uuid[]) from chat_test_ids;
do $$ begin
  if (select count(*) from public.chat_messages where id = (select message from chat_test_ids)) <> 1 then raise exception 'FAIL duplicate send'; end if;
  raise notice 'PASS duplicate send creates one message';
end $$;

select set_config('request.jwt.claim.sub',(select creator::text from chat_test_ids),true);
select set_config('request.jwt.claims',json_build_object('sub',(select creator from chat_test_ids),'role','authenticated')::text,true);
set local role authenticated;
do $$ begin
  if exists(select 1 from storage.objects where bucket_id = 'chat-attachments') then raise exception 'FAIL direct private storage read'; end if;
  if (select count(*) from public.chat_conversations where id = (select thread from chat_test_ids)) <> 1 then raise exception 'FAIL member read'; end if;
  if (select unread from public.chat_inbox_stats() where conversation_id = (select thread from chat_test_ids)) <> 1 then raise exception 'FAIL incoming unread'; end if;
  begin
    insert into public.chat_messages(id,conversation_id,sender_id,body) select gen_random_uuid(),thread,creator,'Bypass attempt' from chat_test_ids;
    raise exception 'FAIL direct write permitted';
  exception when insufficient_privilege then raise notice 'PASS direct message writes denied'; end;
end $$;
reset role;
select public.chat_mark_read(creator,thread,(select seq from public.chat_messages where id = message)) from chat_test_ids;
set local role authenticated;
do $$ begin
  if (select unread from public.chat_inbox_stats() where conversation_id = (select thread from chat_test_ids)) <> 0 then raise exception 'FAIL mark read'; end if;
  raise notice 'PASS read cursor clears incoming unread';
end $$;
reset role;

select set_config('request.jwt.claim.sub',(select brand::text from chat_test_ids),true);
select set_config('request.jwt.claims',json_build_object('sub',(select brand from chat_test_ids),'role','authenticated')::text,true);
set local role authenticated;
do $$ begin
  if (select unread from public.chat_inbox_stats() where conversation_id = (select thread from chat_test_ids)) <> 0 then raise exception 'FAIL own messages counted unread'; end if;
  raise notice 'PASS own outgoing messages never create unread';
end $$;
reset role;
select set_config('request.jwt.claim.sub',(select outsider::text from chat_test_ids),true);
select set_config('request.jwt.claims',json_build_object('sub',(select outsider from chat_test_ids),'role','authenticated')::text,true);
set local role authenticated;
do $$ begin
  if exists(select 1 from public.chat_conversations) or exists(select 1 from public.chat_members) or exists(select 1 from public.chat_messages) or exists(select 1 from public.chat_inbox_stats()) then raise exception 'FAIL nonmember read'; end if;
  if exists(select 1 from public.chat_global_search('Hello')) then raise exception 'FAIL nonmember global search'; end if;
  if exists(select 1 from public.chat_search((select thread from chat_test_ids),'Hello')) then raise exception 'FAIL nonmember search'; end if;
  if public.chat_presence_allowed('chat-presence:'||(select thread from chat_test_ids)) then raise exception 'FAIL nonmember presence'; end if;
  raise notice 'PASS nonmember inbox, message, search and presence denied';
end $$;
reset role;

select public.chat_toggle_reaction(creator,message,'👍') from chat_test_ids;
select public.chat_toggle_reaction(creator,message,'👍') from chat_test_ids;
do $$ begin
  if exists(select 1 from public.chat_reactions where message_id = (select message from chat_test_ids) and active) then raise exception 'FAIL reaction toggle'; end if;
  begin
    perform public.chat_send(outsider,thread,gen_random_uuid(),'Not a member',array[]::uuid[]) from chat_test_ids;
    raise exception 'FAIL forged membership';
  exception when raise_exception then if sqlerrm <> 'chat_forbidden' then raise; end if; end;
  raise notice 'PASS reaction toggle and server RPC membership recheck';
end $$;
-- Exercise campaign triggers with synthetic rows, entirely inside this rollback.
select set_config('creahive.campaign_fn','on',true);
do $$
declare campaign uuid; group_id uuid; owner uuid; hired uuid;
begin
  select brand,creator into owner,hired from chat_test_ids;
  insert into public.campaigns(brand_id,title,brief,deliverables,usage_rights,product_provided,pay_per_creator_paise,spots_total,min_followers,required_niches,required_languages,apply_deadline,content_due_days,revision_rounds,review_window_days)
  values(owner,'Chat trigger test','Temporary campaign','One video','organic_only',false,50000,2,0,array['beauty'],array['hindi'],now()+interval '7 days',7,2,5) returning id into campaign;
  if exists(select 1 from public.chat_conversations where campaign_id = campaign) then raise exception 'FAIL draft group created'; end if;
  update public.campaigns set status = 'live',funded_at = now() where id = campaign;
  select id into group_id from public.chat_conversations where campaign_id = campaign;
  if group_id is null then raise exception 'FAIL launched group missing'; end if;
  insert into public.campaign_creators(campaign_id,creator_id,status) values(campaign,hired,'applied');
  if exists(select 1 from public.chat_members where conversation_id = group_id and user_id = hired) then raise exception 'FAIL applicant in group'; end if;
  update public.campaign_creators set status = 'accepted',agreed_pay_paise = 50000 where campaign_id = campaign and creator_id = hired;
  if (select count(*) from public.chat_members where conversation_id = group_id) <> 2 then raise exception 'FAIL accepted roster'; end if;
  update public.campaign_creators set status = 'paid' where campaign_id = campaign and creator_id = hired;
  if not exists(select 1 from public.chat_members where conversation_id = group_id and user_id = hired) then raise exception 'FAIL paid member removed'; end if;
  update public.campaign_creators set status = 'withdrawn' where campaign_id = campaign and creator_id = hired;
  if exists(select 1 from public.chat_members where conversation_id = group_id and user_id = hired) then raise exception 'FAIL withdrawn member retained'; end if;
  raise notice 'PASS automatic launch group and canonical membership synchronization';
end $$;
set local role anon;
do $$ begin
  begin perform count(*) from public.chat_messages; raise exception 'FAIL anonymous read';
  exception when insufficient_privilege then raise notice 'PASS anonymous message reads denied'; end;
end $$;
reset role;
-- Optional follow-up controls: these assertions run only after the reviewed inbox migration.
do $$
declare ids record; fresh uuid := gen_random_uuid();
begin
  if not exists(select 1 from information_schema.columns where table_schema = 'public' and table_name = 'chat_preferences' and column_name = 'pinned') then
    raise notice 'SKIP inbox controls: migration not applied'; return;
  end if;
  select * into ids from chat_test_ids;
  perform public.chat_update_inbox(ids.brand,ids.thread,'pin');
  if not (select pinned from public.chat_preferences where conversation_id = ids.thread and user_id = ids.brand) then raise exception 'FAIL pin'; end if;
  perform public.chat_update_inbox(ids.brand,ids.thread,'unpin');
  perform public.chat_update_inbox(ids.creator,ids.thread,'clear');
  if not exists(select 1 from public.chat_messages where id = ids.message) then raise exception 'FAIL clear deleted shared history'; end if;
  if coalesce((select cleared_through_seq from public.chat_preferences where conversation_id = ids.thread and user_id = ids.brand),0) <> 0 then raise exception 'FAIL clear affected other user'; end if;
  perform set_config('request.jwt.claim.sub',ids.creator::text,true);
  perform set_config('request.jwt.claims',json_build_object('sub',ids.creator,'role','authenticated')::text,true);
  if exists(select 1 from public.chat_search(ids.thread,'Hello')) then raise exception 'FAIL clear search visibility'; end if;
  perform public.chat_update_inbox(ids.creator,ids.thread,'mark_unread');
  if (select unread from public.chat_inbox_stats() where conversation_id = ids.thread) <> 1 then raise exception 'FAIL manual unread'; end if;
  perform public.chat_update_inbox(ids.creator,ids.thread,'mark_read');
  if (select unread from public.chat_inbox_stats() where conversation_id = ids.thread) <> 0 then raise exception 'FAIL manual read'; end if;
  perform public.chat_update_inbox(ids.creator,ids.thread,'archive');
  if not (select archived from public.chat_preferences where conversation_id = ids.thread and user_id = ids.creator) then raise exception 'FAIL archive'; end if;
  perform public.chat_update_inbox(ids.creator,ids.thread,'unarchive');
  perform public.chat_update_inbox(ids.creator,ids.thread,'delete');
  if not (select deleted from public.chat_preferences where conversation_id = ids.thread and user_id = ids.creator) then raise exception 'FAIL personal delete'; end if;
  perform public.chat_send(ids.brand,ids.thread,fresh,'New message after personal delete',array[]::uuid[]);
  if not exists(select 1 from public.chat_inbox_stats() x join public.chat_preferences p on p.conversation_id = x.conversation_id and p.user_id = ids.creator where x.conversation_id = ids.thread and x.latest_seq > p.cleared_through_seq) then raise exception 'FAIL new message cannot restore inbox visibility'; end if;
  perform public.chat_update_inbox(ids.creator,ids.thread,'block');
  begin
    perform public.chat_send(ids.brand,ids.thread,gen_random_uuid(),'Blocked send',array[]::uuid[]); raise exception 'FAIL blocked send permitted';
  exception when others then if sqlerrm <> 'chat_blocked' then raise; end if; end;
  begin
    perform public.chat_send(ids.creator,ids.thread,gen_random_uuid(),'Blocked reply',array[]::uuid[]); raise exception 'FAIL blocked reply permitted';
  exception when others then if sqlerrm <> 'chat_blocked' then raise; end if; end;
  perform public.chat_update_inbox(ids.creator,ids.thread,'unblock');
  begin
    perform public.chat_update_inbox(ids.outsider,ids.thread,'clear'); raise exception 'FAIL outsider clear permitted';
  exception when others then if sqlerrm <> 'chat_forbidden' then raise; end if; end;
  raise notice 'PASS personal inbox controls: pin, archive, unread, clear/delete isolation, block and outsider denial';
end $$;
rollback;
