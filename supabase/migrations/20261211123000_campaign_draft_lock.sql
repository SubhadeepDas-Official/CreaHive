-- A campaign function may change status. That permission must not also
-- let a brand edit the pay of a live campaign in the same transaction.
-- Only a draft can be edited, unless the caller is an admin.

create or replace function public.guard_campaign_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.brand_id is distinct from old.brand_id then
    raise exception 'The brand on a campaign cannot be changed.';
  end if;

  if new.status is distinct from old.status
     or new.funded_at is distinct from old.funded_at then
    if coalesce(current_setting('creahive.campaign_fn', true), '') <> 'on' then
      raise exception 'Campaign status can only change through a campaign function.';
    end if;
  end if;

  if old.status <> 'draft' and not public.is_admin() then
    raise exception 'Only a draft campaign can be edited.';
  end if;

  return new;
end $$;

revoke all on function public.guard_campaign_update() from public, anon, authenticated;
