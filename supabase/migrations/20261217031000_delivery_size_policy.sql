-- Campaign videos stay at 100 MB. The bucket limit applies to signed uploads.
-- The restrictive policy also rejects a larger object if a client insert is ever allowed.
-- It does not grant access. Service-role signed URLs still bypass row policies.

update storage.buckets
set file_size_limit = 104857600,
    allowed_mime_types = array['video/mp4', 'video/quicktime', 'video/webm'],
    public = false
where id = 'deliverables';

drop policy if exists deliverables_max_100mb on storage.objects;
create policy deliverables_max_100mb
  on storage.objects
  as restrictive
  for all
  to public
  using (
    bucket_id <> 'deliverables'
    or coalesce((metadata->>'size')::bigint, 0) <= 104857600
  )
  with check (
    bucket_id <> 'deliverables'
    or coalesce((metadata->>'size')::bigint, 0) <= 104857600
  );
