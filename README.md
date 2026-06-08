# HireTrack
Github link: https://github.com/zli142-lab/HireTrack\
\
HireTrack is a mobile job portal built with Expo, React Native, TypeScript, Expo Router, and Supabase. It supports both candidate and employer workflows: candidates can browse jobs, save listings, upload a resume, and apply; employers can post jobs, manage listings, review applicants, open submitted resumes, and update application statuses.

## Features

- Email/password authentication with candidate and employer roles
- Candidate home screen with search, popular categories, and recommended jobs
- Job browsing with category filters, keyword search, job details, and saved jobs
- Two-step application flow with resume confirmation and optional message
- Candidate profile editing with skills, location, resume PDF upload, and profile image upload
- Employer job management for creating, editing, and deleting postings
- Employer application review with resume access and status updates
- Supabase-backed profiles, jobs, applications, saved jobs, and storage buckets
- Seed job data fallback when Supabase data is not available
- Responsive Expo app structure for Android, iOS, and web

## Screenshots

| Candidate Home | Candidate Jobs |
| --- | --- |
| ![Candidate home screen](docs/screenshots/candidate_homepage.png) | ![Candidate jobs screen](docs/screenshots/candidate_jobs.png) |

| Candidate Profile | Employer Jobs |
| --- | --- |
| ![Candidate profile screen](docs/screenshots/candidate_profile.png) | ![Employer jobs screen](docs/screenshots/employer_jobs.png) |

| Add Job | Review Applicant |
| --- | --- |
| ![Employer add job screen](docs/screenshots/employer_add_job.png) | ![Employer review applicant screen](docs/screenshots/employer_review_applicant.png) |

## Tech Stack

- Expo 56
- React Native 0.85
- React 19
- TypeScript
- Expo Router
- Supabase Auth, Postgres, Row Level Security, and Storage
- AsyncStorage for persisted auth sessions

## Project Structure

```text
src/
  app/                 App routes and tab screens
  components/          Shared UI components
  constants/           Theme and layout constants
  context/             Portal state, auth, and Supabase actions
  data/                Type definitions and seed data
  hooks/               Theme/color-scheme hooks
  lib/                 Supabase client setup
supabase/
  schema.sql
  jobs-applications-migration.sql
  storage-migration.sql
assets/
  images/
```

## Getting Started

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Start the development server:

```bash
npm start
```

Then open the app with Expo Go, an Android emulator, an iOS simulator, or the web build.

## Supabase Setup

Create a Supabase project, then run the SQL files in the Supabase SQL Editor in this order:

1. `supabase/schema.sql`
2. `supabase/jobs-applications-migration.sql`
3. `supabase/storage-migration.sql`

These scripts create the profile schema, job/application tables, saved jobs table, row-level security policies, seed job listings, and storage buckets for resumes and profile images.

For smoother testing, disable email confirmation in Supabase Auth settings or confirm new users manually after registration.

### Supabase Screenshots

| Database Tables | RLS Policies |
| --- | --- |
| ![Supabase database tables](docs/screenshots/supabase_database.png) | ![Supabase row-level security policies](docs/screenshots/supabase_policies.png) |

| Storage Buckets |
| --- |
| ![Supabase storage buckets](docs/screenshots/supabase_storage_buckets.png) |

## Available Scripts

```bash
npm start        # Start Expo
npm run android  # Start on Android
npm run ios      # Start on iOS
npm run web      # Start web version
npm run lint     # Run Expo linting
```

## App Roles

Candidates can register, update their profile, upload a resume, search jobs, save jobs, apply for roles, and track application status.

Employers can register as an employer, update company details, create job postings, edit or delete their postings, review received applications, open candidate resumes, and move applications through statuses such as reviewing, interview, offer, and declined.

## Notes

- The app shows a setup notice when Supabase environment variables are missing.
- Job seed data in `src/data/portal-data.ts` keeps the interface useful even before Supabase returns job rows.
- Resume uploads use the private `resumes` storage bucket; profile images use the public `profile-images` bucket.
