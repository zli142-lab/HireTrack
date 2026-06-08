create table if not exists public.jobs (
  id text primary key,
  employer_id text not null,
  employer_email text not null,
  title text not null,
  company text not null,
  location text not null,
  job_type text not null,
  category text not null,
  salary text not null,
  shift_schedule text not null,
  description text not null,
  requirements text[] not null default '{}',
  employer_image_url text,
  posted_at timestamptz not null default now()
);

alter table public.jobs
add column if not exists employer_image_url text;

alter table public.jobs enable row level security;

drop policy if exists "Anyone authenticated can read jobs" on public.jobs;
create policy "Anyone authenticated can read jobs"
on public.jobs
for select
to authenticated
using (true);

drop policy if exists "Employers can create their own jobs" on public.jobs;
create policy "Employers can create their own jobs"
on public.jobs
for insert
to authenticated
with check (employer_id = auth.uid()::text);

drop policy if exists "Employers can update their own jobs" on public.jobs;
create policy "Employers can update their own jobs"
on public.jobs
for update
to authenticated
using (employer_id = auth.uid()::text)
with check (employer_id = auth.uid()::text);

drop policy if exists "Employers can delete their own jobs" on public.jobs;
create policy "Employers can delete their own jobs"
on public.jobs
for delete
to authenticated
using (employer_id = auth.uid()::text);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users(id) on delete cascade,
  job_id text not null references public.jobs(id) on delete cascade,
  cover_letter text not null,
  resume_url text,
  applicant_image_url text,
  applicant_name text,
  applicant_email text,
  status text not null default 'submitted',
  applied_at timestamptz not null default now(),
  unique (applicant_id, job_id)
);

alter table public.applications
add column if not exists applicant_image_url text;

alter table public.applications
add column if not exists applicant_name text;

alter table public.applications
add column if not exists applicant_email text;

alter table public.applications enable row level security;

drop policy if exists "Users can read their own applications" on public.applications;
create policy "Users can read their own applications"
on public.applications
for select
to authenticated
using (auth.uid() = applicant_id);

drop policy if exists "Users can create their own applications" on public.applications;
create policy "Users can create their own applications"
on public.applications
for insert
to authenticated
with check (auth.uid() = applicant_id);

drop policy if exists "Employers can read applications for their jobs" on public.applications;
create policy "Employers can read applications for their jobs"
on public.applications
for select
to authenticated
using (
  exists (
    select 1
    from public.jobs
    where jobs.id = applications.job_id
      and jobs.employer_id = auth.uid()::text
  )
);

drop policy if exists "Employers can update applications for their jobs" on public.applications;
create policy "Employers can update applications for their jobs"
on public.applications
for update
to authenticated
using (
  exists (
    select 1
    from public.jobs
    where jobs.id = applications.job_id
      and jobs.employer_id = auth.uid()::text
  )
)
with check (
  exists (
    select 1
    from public.jobs
    where jobs.id = applications.job_id
      and jobs.employer_id = auth.uid()::text
  )
);

create table if not exists public.saved_jobs (
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id text not null references public.jobs(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

alter table public.saved_jobs enable row level security;

drop policy if exists "Users can read their own saved jobs" on public.saved_jobs;
create policy "Users can read their own saved jobs"
on public.saved_jobs
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can save their own jobs" on public.saved_jobs;
create policy "Users can save their own jobs"
on public.saved_jobs
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own saved jobs" on public.saved_jobs;
create policy "Users can delete their own saved jobs"
on public.saved_jobs
for delete
to authenticated
using (auth.uid() = user_id);

insert into public.jobs (
  id,
  employer_id,
  employer_email,
  title,
  company,
  location,
  job_type,
  category,
  salary,
  shift_schedule,
  description,
  requirements,
  posted_at
) values
  (
    'job-1',
    'employer-1',
    'careers@northshoreapps.example',
    'Junior React Native Developer',
    'Northshore Apps',
    'Thunder Bay, ON',
    'Full-time',
    'IT & Software',
    '$58,000 - $72,000',
    'Day shift, Monday to Friday',
    'Build production mobile features for local service companies using Expo, TypeScript, and reusable UI components. You will work with designers and backend developers to ship reliable Android, iOS, and web features.',
    array['React Native', 'TypeScript', 'Git', 'REST APIs'],
    '2026-06-04'
  ),
  (
    'job-2',
    'employer-2',
    'hiring@superiordigital.example',
    'Digital Marketing Coordinator',
    'Superior Digital Lab',
    'Remote, Canada',
    'Full-time',
    'Marketing',
    '$48,000 - $60,000',
    'Flexible day shift',
    'Plan campaigns, write job-market content, and report on digital campaign performance for hiring teams. This role supports growth campaigns across email, search, and social channels.',
    array['SEO', 'Analytics', 'Content writing', 'Campaign planning'],
    '2026-06-02'
  ),
  (
    'job-3',
    'employer-3',
    'jobs@lakeviewtalent.example',
    'Inside Sales Representative',
    'Lakeview Talent Group',
    'Thunder Bay, ON',
    'Full-time',
    'Sales',
    '$45,000 + commission',
    'Day shift, occasional evenings',
    'Contact prospective clients, qualify leads, maintain accurate opportunity notes, and support the sales team with follow-up scheduling and proposal preparation.',
    array['Communication', 'CRM', 'Negotiation', 'Customer service'],
    '2026-05-31'
  ),
  (
    'job-4',
    'employer-4',
    'design@harbourcloud.example',
    'Product Designer',
    'Harbour Cloud',
    'Hybrid',
    'Contract',
    'Design',
    '$45/hr - $60/hr',
    'Project-based flexible schedule',
    'Design mobile workflows, prototype job-search experiences, and collaborate with developers on polished UI. You will turn product requirements into practical screens and design specs.',
    array['Figma', 'Prototyping', 'User flows', 'Design systems'],
    '2026-05-29'
  ),
  (
    'job-5',
    'employer-5',
    'finance@maplestudio.example',
    'Financial Operations Assistant',
    'Maple Finance Studio',
    'Toronto, ON',
    'Part-time',
    'Finance',
    '$27/hr',
    'Part-time, 20 hours per week',
    'Support invoice review, spreadsheet reconciliation, and monthly finance reporting tasks. This position is ideal for candidates with strong organization and accuracy.',
    array['Excel', 'Attention to detail', 'Bookkeeping', 'Reporting'],
    '2026-05-27'
  ),
  (
    'job-6',
    'employer-6',
    'careers@northernhealth.example',
    'Patient Portal Support Clerk',
    'Northern Health Works',
    'Thunder Bay, ON',
    'Full-time',
    'Healthcare',
    '$42,000 - $50,000',
    'Day shift with rotating weekends',
    'Help patients navigate online services, update records, and escalate technical issues with care. Privacy awareness and calm communication are essential.',
    array['Privacy awareness', 'Data entry', 'Communication', 'Patient service'],
    '2026-05-25'
  ),
  (
    'job-7',
    'employer-7',
    'education@lakeheadlearning.example',
    'Learning Platform Assistant',
    'Lakehead Learning Centre',
    'Thunder Bay, ON',
    'Internship',
    'Education',
    '$23/hr',
    'Weekdays, 15-25 hours per week',
    'Support course content uploads, student resource pages, and instructor dashboard maintenance. You will help keep digital learning resources organized and accessible.',
    array['LMS tools', 'Content editing', 'Student support', 'Organization'],
    '2026-05-23'
  ),
  (
    'job-8',
    'employer-8',
    'hr@superiorengineering.example',
    'Junior Mechanical Engineer',
    'Superior Engineering Co.',
    'Sault Ste. Marie, ON',
    'Full-time',
    'Engineering',
    '$62,000 - $76,000',
    'Day shift, Monday to Friday',
    'Assist with design documentation, site reviews, and technical coordination for industrial projects. The role includes field notes, drawings, and collaboration with senior engineers.',
    array['CAD', 'Technical writing', 'Problem solving', 'Safety awareness'],
    '2026-05-21'
  ),
  (
    'job-9',
    'employer-9',
    'adminjobs@northstar.example',
    'Office Administrator',
    'North Star Services',
    'Thunder Bay, ON',
    'Full-time',
    'Administration',
    '$44,000 - $52,000',
    'Day shift, Monday to Friday',
    'Coordinate schedules, prepare documents, answer inquiries, and keep office operations moving smoothly. This role supports managers and client-facing staff.',
    array['Scheduling', 'Microsoft Office', 'Customer service', 'Records management'],
    '2026-05-19'
  )
on conflict (id) do update
set employer_id = excluded.employer_id,
    employer_email = excluded.employer_email,
    title = excluded.title,
    company = excluded.company,
    location = excluded.location,
    job_type = excluded.job_type,
    category = excluded.category,
    salary = excluded.salary,
    shift_schedule = excluded.shift_schedule,
    description = excluded.description,
    requirements = excluded.requirements,
    posted_at = excluded.posted_at;
