insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 10485760, array['application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-images', 'profile-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Users can manage own profile images'
  ) then
    create policy "Users can manage own profile images"
    on storage.objects
    for all
    to authenticated
    using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text)
    with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Users can manage own resumes'
  ) then
    create policy "Users can manage own resumes"
    on storage.objects
    for all
    to authenticated
    using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text)
    with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Employers can read applicant resumes for their jobs'
  ) then
    create policy "Employers can read applicant resumes for their jobs"
    on storage.objects
    for select
    to authenticated
    using (
      bucket_id = 'resumes'
      and exists (
        select 1
        from public.applications
        join public.jobs on jobs.id = applications.job_id
        where applications.applicant_id::text = (storage.foldername(storage.objects.name))[1]
          and jobs.employer_id = auth.uid()::text
      )
    );
  end if;
end $$;
