-- Private document archive. The first path segment is the teacher's Auth UUID.
begin;

insert into storage.buckets (id, name, public, file_size_limit)
values ('examlab-documents', 'examlab-documents', false, 20971520)
on conflict (id) do update set public = false, file_size_limit = 20971520;

drop policy if exists examlab_documents_select_own on storage.objects;
create policy examlab_documents_select_own on storage.objects
  for select to authenticated
  using (bucket_id = 'examlab-documents'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists examlab_documents_insert_own on storage.objects;
create policy examlab_documents_insert_own on storage.objects
  for insert to authenticated
  with check (bucket_id = 'examlab-documents'
              and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists examlab_documents_delete_own on storage.objects;
create policy examlab_documents_delete_own on storage.objects
  for delete to authenticated
  using (bucket_id = 'examlab-documents'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
