create type public.user_role as enum ('candidate', 'employer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role public.user_role not null default 'candidate',
  headline text not null default '',
  location text not null default 'Thunder Bay, ON',
  skills text[] not null default '{}',
  resume_url text,
  profile_image_url text,
  company_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    email,
    role,
    headline,
    location,
    skills,
    profile_image_url,
    company_name
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'New Portal User'),
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'candidate'),
    case
      when coalesce(new.raw_user_meta_data->>'role', 'candidate') = 'employer'
        then 'Employer managing active openings'
      else 'Candidate building a job-ready profile'
    end,
    'Thunder Bay, ON',
    case
      when coalesce(new.raw_user_meta_data->>'role', 'candidate') = 'employer'
        then array['Recruiting', 'Hiring']
      else array['React Native', 'Teamwork']
    end,
    null,
    case
      when coalesce(new.raw_user_meta_data->>'role', 'candidate') = 'employer'
        then 'Demo Employer'
      else null
    end
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles
add column if not exists profile_image_url text;
