-- Saving a draft asks the database to return the new id.
-- The select check used to look the row up again, and that lookup cannot see a row that is still being inserted.
-- The owning brand is allowed to read the row directly, which is the same access they already have.

drop policy campaigns_select on public.campaigns;

create policy campaigns_select on public.campaigns
  for select to authenticated
  using (
    brand_id = (select auth.uid())
    or public.can_read_campaign(id)
  );
