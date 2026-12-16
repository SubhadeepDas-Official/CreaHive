-- A creator can accept or decline their own invite.
-- Direct updates stay blocked. This function sets creahive.campaign_fn first.
-- Accept copies the campaign pay onto the membership. Decline does not.

create or replace function public.respond_to_invite(campaign_id uuid, decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  current_status public.campaign_creator_status;
  next_status public.campaign_creator_status;
  pay integer;
begin
  if uid is null then
    raise exception 'You need to be logged in.';
  end if;

  if decision not in ('accept', 'decline') then
    raise exception 'Choose accept or decline.';
  end if;

  if not exists (
    select 1
    from public.profiles p
    join public.creator_profiles c on c.user_id = p.id
    where p.id = uid
      and p.role = 'creator'
      and c.onboarding_completed
  ) then
    raise exception 'Finish your creator profile before responding to an invite.';
  end if;

  select status into current_status
  from public.campaign_creators
  where campaign_creators.campaign_id = campaign_id
    and creator_id = uid
  for update;

  if current_status is null then
    raise exception 'This invite does not exist.';
  end if;

  if current_status <> 'invited' then
    raise exception 'You can only respond to an invite.';
  end if;

  next_status := case when decision = 'accept' then 'accepted' else 'declined' end;

  if next_status = 'accepted' then
    select campaigns.pay_per_creator_paise into pay
    from public.campaigns
    where campaigns.id = campaign_id;
  end if;

  perform set_config('creahive.campaign_fn', 'on', true);
  update public.campaign_creators
    set status = next_status,
        accepted_at = case when next_status = 'accepted' then now() else accepted_at end,
        agreed_pay_paise = case
          when next_status = 'accepted' and agreed_pay_paise is null then pay
          else agreed_pay_paise
        end,
        status_changed_at = now()
    where campaign_creators.campaign_id = campaign_id
      and creator_id = uid;
end $$;

revoke all on function public.respond_to_invite(uuid, text) from public, anon;
grant execute on function public.respond_to_invite(uuid, text) to authenticated;
