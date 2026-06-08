import { User } from '@supabase/supabase-js';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  Application,
  Job,
  Profile,
  jobs as seedJobs,
  UserRole,
} from '@/data/portal-data';
import { getAuthRedirectUrl, isSupabaseConfigured, supabase } from '@/lib/supabase';

type AuthPayload = {
  email: string;
  password: string;
};

type RegisterPayload = AuthPayload & {
  fullName: string;
  role: UserRole;
};

type ProfileUpdates = Partial<
  Pick<Profile, 'fullName' | 'headline' | 'location' | 'skills' | 'resumeUrl' | 'profileImageUrl' | 'companyName'>
>;

type CreateJobPayload = Pick<
  Job,
  'title' | 'company' | 'location' | 'jobType' | 'category' | 'salary' | 'shiftSchedule' | 'description' | 'requirements'
>;

type PortalContextValue = {
  profile: Profile | null;
  jobs: Job[];
  applications: Application[];
  savedJobIds: string[];
  authLoading: boolean;
  authMessage: string | null;
  isAuthConfigured: boolean;
  signIn: (payload: AuthPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: ProfileUpdates) => Promise<void>;
  createJob: (payload: CreateJobPayload) => Promise<void>;
  updateJob: (jobId: string, payload: CreateJobPayload) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;
  updateApplicationStatus: (applicationId: string, status: Application['status']) => Promise<void>;
  toggleSavedJob: (jobId: string) => Promise<void>;
  submitApplication: (jobId: string, coverLetter: string) => Promise<void>;
};

type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  headline: string;
  location: string;
  skills: string[];
  resume_url: string | null;
  profile_image_url: string | null;
  company_name: string | null;
};

type JobRow = {
  id: string;
  employer_id: string;
  employer_email: string;
  title: string;
  company: string;
  location: string;
  job_type: Job['jobType'];
  category: string;
  salary: string;
  shift_schedule: string;
  description: string;
  requirements: string[];
  employer_image_url: string | null;
  posted_at: string;
};

type ApplicationRow = {
  id: string;
  job_id: string;
  applicant_id: string;
  status: Application['status'];
  cover_letter: string;
  resume_url: string | null;
  applicant_image_url: string | null;
  applicant_name: string | null;
  applicant_email: string | null;
  applied_at: string;
};

type SavedJobRow = {
  job_id: string;
};

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

// Converts a profile row returned from Supabase into the frontend Profile shape used by the app.
function rowToProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    headline: row.headline,
    location: row.location,
    skills: row.skills,
    resumeUrl: row.resume_url ?? undefined,
    profileImageUrl: row.profile_image_url ?? undefined,
    companyName: row.company_name ?? undefined,
  };
}

// Converts frontend profile update field names into the matching Supabase column names.
function updatesToRow(updates: ProfileUpdates) {
  return {
    full_name: updates.fullName,
    headline: updates.headline,
    location: updates.location,
    skills: updates.skills,
    resume_url: updates.resumeUrl,
    profile_image_url: updates.profileImageUrl,
    company_name: updates.companyName,
  };
}

// Removes undefined values before sending an update object to Supabase.
function cleanRow<T extends Record<string, unknown>>(row: T) {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined));
}

// Builds a default profile for a newly authenticated user when no profile row exists yet.
function getDefaultProfile(user: User, fullName = 'New Portal User', role: UserRole = 'candidate'): Profile {
  return {
    id: user.id,
    fullName,
    email: user.email ?? '',
    role,
    headline: role === 'candidate' ? 'Candidate building a job-ready profile' : 'Employer managing active openings',
    location: 'Thunder Bay, ON',
    skills: role === 'candidate' ? ['React Native', 'Teamwork'] : ['Recruiting', 'Hiring'],
    companyName: role === 'employer' ? 'Demo Employer' : undefined,
  };
}

// Converts a frontend Profile object into the database row format used when inserting/upserting a profile.
function profileToInsertRow(profile: Profile) {
  return {
    id: profile.id,
    full_name: profile.fullName,
    email: profile.email,
    role: profile.role,
    headline: profile.headline,
    location: profile.location,
    skills: profile.skills,
    resume_url: profile.resumeUrl ?? null,
    profile_image_url: profile.profileImageUrl ?? null,
    company_name: profile.companyName ?? null,
  };
}

// Converts a job row returned from Supabase into the frontend Job shape used by screens.
function rowToJob(row: JobRow): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    jobType: row.job_type,
    category: row.category,
    salary: row.salary,
    shiftSchedule: row.shift_schedule,
    postedAt: row.posted_at.slice(0, 10),
    description: row.description,
    requirements: row.requirements,
    employerId: row.employer_id,
    employerEmail: row.employer_email,
    employerImageUrl: row.employer_image_url ?? undefined,
  };
}

// Converts an application row returned from Supabase into the frontend Application shape used by screens.
function rowToApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    jobId: row.job_id,
    applicantId: row.applicant_id,
    status: row.status,
    appliedAt: row.applied_at.slice(0, 10),
    coverLetter: row.cover_letter,
    resumeUrl: row.resume_url ?? undefined,
    applicantImageUrl: row.applicant_image_url ?? undefined,
    applicantName: row.applicant_name ?? undefined,
    applicantEmail: row.applicant_email ?? undefined,
  };
}

// Provides shared portal state and actions, including auth, profiles, jobs, saved jobs, and applications.
export function PortalProvider({ children }: PropsWithChildren) {
  // main state control and update functions
  const [profile, setProfile] = useState<Profile | null>(null);
  const [jobs, setJobs] = useState<Job[]>(seedJobs);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authMessage, setAuthMessage] = useState<string | null>(
    isSupabaseConfigured
      ? null
      : 'Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to enable Supabase Auth.',
  );
  const [applications, setApplications] = useState<Application[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);

  //Load job postings from the Supabase jobs table.
  const loadJobs = useCallback(async () => {
    const { data, error } = await supabase.from('jobs').select('*').order('posted_at', { ascending: false });

    if (error || !data || data.length === 0) {
      setJobs(seedJobs);
      return;
    }

    setJobs((data as JobRow[]).map(rowToJob));
  }, []);

  //Load applications from the Supabase applications table.
  const loadApplications = useCallback(async (nextProfile: Profile) => {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('applied_at', { ascending: false });

    if (error) {
      setAuthMessage(error.message);
      return;
    }

    const rows = (data as ApplicationRow[]).map(rowToApplication);
    setApplications(
      nextProfile.role === 'candidate'
        ? rows.filter((application) => application.applicantId === nextProfile.id)
        : rows,
    );
  }, []);

  //Load saved job IDs from the Supabase saved_jobs table for the current user.
  const loadSavedJobs = useCallback(async (profileId: string) => {
    const { data, error } = await supabase.from('saved_jobs').select('job_id').eq('user_id', profileId);

    if (error) {
      return;
    }

    setSavedJobIds((data as SavedJobRow[]).map((row) => row.job_id));
  }, []);

  //Load the profile for the currently authenticated Supabase user.
  const loadProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setApplications([]);
      setSavedJobIds([]);
      return;
    }

    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle<ProfileRow>();

    if (error) {
      setAuthMessage(error.message);
      setProfile(null);
      return;
    }

    if (data) {
      setAuthMessage(null);
      const nextProfile = rowToProfile(data);
      setProfile(nextProfile);
      await loadApplications(nextProfile);
      await loadSavedJobs(nextProfile.id);
      return;
    }

    const defaultProfile = getDefaultProfile(user);
    const { data: insertedProfile, error: insertError } = await supabase
      .from('profiles')
      .upsert(profileToInsertRow(defaultProfile), { onConflict: 'id' })
      .select('*')
      .single<ProfileRow>();

    if (insertError) {
      setAuthMessage(insertError.message);
      setProfile(defaultProfile);
      return;
    }

    setAuthMessage(null);
    const nextProfile = rowToProfile(insertedProfile);
    setProfile(nextProfile);
    await loadApplications(nextProfile);
    await loadSavedJobs(nextProfile.id);
  }, [loadApplications, loadSavedJobs]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let mounted = true;

    //When the app opens, restore the previous login session and load the user’s data.
    async function restoreSession() {
      await loadJobs();
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) {
        return;
      }

      if (error) {
        setAuthMessage(error.message);
      }

      await loadProfile(data.session?.user ?? null);
      setAuthLoading(false);
    }

    restoreSession();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session?.user ?? null);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [loadJobs, loadProfile]);

  const value = useMemo<PortalContextValue>(
    () => ({
      profile,
      jobs,
      applications,
      savedJobIds,
      authLoading,
      authMessage,
      isAuthConfigured: isSupabaseConfigured,
      async signIn({ email, password }) {
        setAuthLoading(true);
        setAuthMessage(null);

        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setAuthMessage(error.message);
          setAuthLoading(false);
          return;
        }

        await loadProfile(data.user);
        setAuthLoading(false);
      },
      async register({ fullName, email, password, role }) {
        setAuthLoading(true);
        setAuthMessage(null);

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: getAuthRedirectUrl(),
            data: {
              full_name: fullName.trim() || 'New Portal User',
              role,
            },
          },
        });

        if (error) {
          setAuthMessage(error.message);
          setAuthLoading(false);
          return;
        }

        if (!data.session && data.user) {
          setAuthMessage('Registration created. Check email confirmation settings before logging in.');
          setAuthLoading(false);
          return;
        }

        await loadProfile(data.user);
        setAuthLoading(false);
      },
      async signOut() {
        setAuthLoading(true);
        setAuthMessage(null);

        const { error } = await supabase.auth.signOut();

        if (error) {
          setAuthMessage(error.message);
        }

        setProfile(null);
        setApplications([]);
        setSavedJobIds([]);
        setAuthLoading(false);
      },
      async updateProfile(updates) {
        if (!profile) {
          return;
        }

        setAuthLoading(true);
        setAuthMessage(null);

        const { data, error } = await supabase
          .from('profiles')
          .update(cleanRow(updatesToRow(updates)))
          .eq('id', profile.id)
          .select('*')
          .single<ProfileRow>();

        if (error) {
          setAuthMessage(error.message);
          setAuthLoading(false);
          return;
        }

        setAuthMessage(null);
        setProfile(rowToProfile(data));
        setAuthLoading(false);
      },
      async createJob(payload) {
        if (!profile || profile.role !== 'employer') {
          return;
        }

        const jobId = `job-${Date.now()}`;
        const postedAt = new Date().toISOString();
        const nextJob: Job = {
          id: jobId,
          employerId: profile.id,
          employerEmail: profile.email,
          title: payload.title,
          company: payload.company || profile.companyName || profile.fullName,
          location: payload.location,
          jobType: payload.jobType,
          category: payload.category,
          salary: payload.salary,
          shiftSchedule: payload.shiftSchedule,
          description: payload.description,
          requirements: payload.requirements,
          employerImageUrl: profile.profileImageUrl,
          postedAt: postedAt.slice(0, 10),
        };

        const { error } = await supabase.from('jobs').insert({
          id: nextJob.id,
          employer_id: nextJob.employerId,
          employer_email: nextJob.employerEmail,
          title: nextJob.title,
          company: nextJob.company,
          location: nextJob.location,
          job_type: nextJob.jobType,
          category: nextJob.category,
          salary: nextJob.salary,
          shift_schedule: nextJob.shiftSchedule,
          description: nextJob.description,
          requirements: nextJob.requirements,
          employer_image_url: nextJob.employerImageUrl ?? null,
          posted_at: postedAt,
        });

        if (error) {
          setAuthMessage(error.message);
          return;
        }

        setJobs((current) => [nextJob, ...current]);
      },
      async updateJob(jobId, payload) {
        if (!profile || profile.role !== 'employer') {
          return;
        }

        const { data, error } = await supabase
          .from('jobs')
          .update({
            title: payload.title,
            company: payload.company || profile.companyName || profile.fullName,
            location: payload.location,
            job_type: payload.jobType,
            category: payload.category,
            salary: payload.salary,
            shift_schedule: payload.shiftSchedule,
            description: payload.description,
            requirements: payload.requirements,
            employer_image_url: profile.profileImageUrl ?? null,
          })
          .eq('id', jobId)
          .eq('employer_id', profile.id)
          .select('*')
          .single<JobRow>();

        if (error) {
          setAuthMessage(error.message);
          return;
        }

        const updatedJob = rowToJob(data);
        setJobs((current) => current.map((job) => (job.id === jobId ? updatedJob : job)));
        setAuthMessage(null);
      },
      async deleteJob(jobId) {
        if (!profile || profile.role !== 'employer') {
          return;
        }

        const { error } = await supabase.from('jobs').delete().eq('id', jobId).eq('employer_id', profile.id);

        if (error) {
          setAuthMessage(error.message);
          return;
        }

        setJobs((current) => current.filter((job) => job.id !== jobId));
        setApplications((current) => current.filter((application) => application.jobId !== jobId));
        setSavedJobIds((current) => current.filter((id) => id !== jobId));
        setAuthMessage(null);
      },
      async updateApplicationStatus(applicationId, status) {
        const { error } = await supabase.from('applications').update({ status }).eq('id', applicationId);

        if (error) {
          setAuthMessage(error.message);
          return;
        }

        setApplications((current) =>
          current.map((application) =>
            application.id === applicationId ? { ...application, status } : application,
          ),
        );
      },
      async toggleSavedJob(jobId) {
        if (!profile) {
          return;
        }

        const isSaved = savedJobIds.includes(jobId);
        setSavedJobIds((current) =>
          isSaved ? current.filter((id) => id !== jobId) : [...current, jobId],
        );

        const { error } = isSaved
          ? await supabase.from('saved_jobs').delete().eq('user_id', profile.id).eq('job_id', jobId)
          : await supabase.from('saved_jobs').insert({ user_id: profile.id, job_id: jobId });

        if (error) {
          setAuthMessage(error.message);
          setSavedJobIds((current) =>
            isSaved ? [...current, jobId] : current.filter((id) => id !== jobId),
          );
        }
      },
      async submitApplication(jobId, coverLetter) {
        if (!profile || applications.some((application) => application.jobId === jobId)) {
          return;
        }

        const fallbackCoverLetter =
          coverLetter.trim() || 'I am interested in this role and would like to be considered.';

        const { data, error } = await supabase
          .from('applications')
          .insert({
            job_id: jobId,
            applicant_id: profile.id,
            cover_letter: fallbackCoverLetter,
            resume_url: profile.resumeUrl ?? null,
            applicant_image_url: profile.profileImageUrl ?? null,
            applicant_name: profile.fullName,
            applicant_email: profile.email,
            status: 'submitted',
          })
          .select('*')
          .single<ApplicationRow>();

        if (error) {
          setAuthMessage(error.message);
          return;
        }

        setApplications((current) => [rowToApplication(data), ...current]);
      },
    }),
    [applications, authLoading, authMessage, jobs, loadProfile, profile, savedJobIds],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const context = useContext(PortalContext);

  if (!context) {
    throw new Error('usePortal must be used inside PortalProvider');
  }

  return context;
}
