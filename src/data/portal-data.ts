export type UserRole = 'candidate' | 'employer';

export type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  headline: string;
  location: string;
  skills: string[];
  resumeUrl?: string;
  profileImageUrl?: string;
  companyName?: string;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  category: string;
  salary: string;
  shiftSchedule: string;
  postedAt: string;
  description: string;
  requirements: string[];
  employerId: string;
  employerEmail: string;
  employerImageUrl?: string;
};

export type ApplicationStatus = 'submitted' | 'reviewing' | 'interview' | 'offer' | 'declined';

export type Application = {
  id: string;
  jobId: string;
  applicantId: string;
  status: ApplicationStatus;
  appliedAt: string;
  coverLetter: string;
  resumeUrl?: string;
  applicantImageUrl?: string;
  applicantName?: string;
  applicantEmail?: string;
};

export const demoProfile: Profile = {
  id: 'profile-1',
  fullName: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  role: 'candidate',
  headline: 'Junior mobile developer seeking React Native roles',
  location: 'Thunder Bay, ON',
  skills: ['React Native', 'TypeScript', 'Expo', 'UI Design'],
  resumeUrl: 'resume-alex-morgan.pdf',
};

export const jobs: Job[] = [
  {
    id: 'job-1',
    title: 'Junior React Native Developer',
    company: 'Northshore Apps',
    location: 'Thunder Bay, ON',
    jobType: 'Full-time',
    category: 'IT & Software',
    salary: '$58,000 - $72,000',
    shiftSchedule: 'Day shift, Monday to Friday',
    postedAt: '2026-06-04',
    description:
      'Build production mobile features for local service companies using Expo, TypeScript, and reusable UI components.',
    requirements: ['React Native', 'TypeScript', 'Git', 'REST APIs'],
    employerId: 'employer-1',
    employerEmail: 'careers@northshoreapps.example',
  },
  {
    id: 'job-2',
    title: 'Digital Marketing Coordinator',
    company: 'Superior Digital Lab',
    location: 'Remote, Canada',
    jobType: 'Full-time',
    category: 'Marketing',
    salary: '$48,000 - $60,000',
    shiftSchedule: 'Flexible day shift',
    postedAt: '2026-06-02',
    description:
      'Plan campaigns, write job-market content, and report on digital campaign performance for hiring teams.',
    requirements: ['SEO', 'Analytics', 'Content writing', 'Campaign planning'],
    employerId: 'employer-2',
    employerEmail: 'hiring@superiordigital.example',
  },
  {
    id: 'job-3',
    title: 'Inside Sales Representative',
    company: 'Lakeview Talent Group',
    location: 'Thunder Bay, ON',
    jobType: 'Full-time',
    category: 'Sales',
    salary: '$45,000 + commission',
    shiftSchedule: 'Day shift, occasional evenings',
    postedAt: '2026-05-31',
    description:
      'Contact prospective clients, qualify leads, and maintain accurate opportunity notes in the CRM.',
    requirements: ['Communication', 'CRM', 'Negotiation', 'Customer service'],
    employerId: 'employer-3',
    employerEmail: 'jobs@lakeviewtalent.example',
  },
  {
    id: 'job-4',
    title: 'Product Designer',
    company: 'Harbour Cloud',
    location: 'Hybrid',
    jobType: 'Contract',
    category: 'Design',
    salary: '$45/hr - $60/hr',
    shiftSchedule: 'Project-based flexible schedule',
    postedAt: '2026-05-29',
    description:
      'Design mobile workflows, prototype job-search experiences, and collaborate with developers on polished UI.',
    requirements: ['Figma', 'Prototyping', 'User flows', 'Design systems'],
    employerId: 'employer-4',
    employerEmail: 'design@harbourcloud.example',
  },
  {
    id: 'job-5',
    title: 'Financial Operations Assistant',
    company: 'Maple Finance Studio',
    location: 'Toronto, ON',
    jobType: 'Part-time',
    category: 'Finance',
    salary: '$27/hr',
    shiftSchedule: 'Part-time, 20 hours per week',
    postedAt: '2026-05-27',
    description:
      'Support invoice review, spreadsheet reconciliation, and monthly finance reporting tasks.',
    requirements: ['Excel', 'Attention to detail', 'Bookkeeping', 'Reporting'],
    employerId: 'employer-5',
    employerEmail: 'finance@maplestudio.example',
  },
  {
    id: 'job-6',
    title: 'Patient Portal Support Clerk',
    company: 'Northern Health Works',
    location: 'Thunder Bay, ON',
    jobType: 'Full-time',
    category: 'Healthcare',
    salary: '$42,000 - $50,000',
    shiftSchedule: 'Day shift with rotating weekends',
    postedAt: '2026-05-25',
    description:
      'Help patients navigate online services, update records, and escalate technical issues with care.',
    requirements: ['Privacy awareness', 'Data entry', 'Communication', 'Patient service'],
    employerId: 'employer-6',
    employerEmail: 'careers@northernhealth.example',
  },
  {
    id: 'job-7',
    title: 'Learning Platform Assistant',
    company: 'Lakehead Learning Centre',
    location: 'Thunder Bay, ON',
    jobType: 'Internship',
    category: 'Education',
    salary: '$23/hr',
    shiftSchedule: 'Weekdays, 15-25 hours per week',
    postedAt: '2026-05-23',
    description:
      'Support course content uploads, student resource pages, and instructor dashboard maintenance.',
    requirements: ['LMS tools', 'Content editing', 'Student support', 'Organization'],
    employerId: 'employer-7',
    employerEmail: 'education@lakeheadlearning.example',
  },
  {
    id: 'job-8',
    title: 'Junior Mechanical Engineer',
    company: 'Superior Engineering Co.',
    location: 'Sault Ste. Marie, ON',
    jobType: 'Full-time',
    category: 'Engineering',
    salary: '$62,000 - $76,000',
    shiftSchedule: 'Day shift, Monday to Friday',
    postedAt: '2026-05-21',
    description:
      'Assist with design documentation, site reviews, and technical coordination for industrial projects.',
    requirements: ['CAD', 'Technical writing', 'Problem solving', 'Safety awareness'],
    employerId: 'employer-8',
    employerEmail: 'hr@superiorengineering.example',
  },
  {
    id: 'job-9',
    title: 'Office Administrator',
    company: 'North Star Services',
    location: 'Thunder Bay, ON',
    jobType: 'Full-time',
    category: 'Administration',
    salary: '$44,000 - $52,000',
    shiftSchedule: 'Day shift, Monday to Friday',
    postedAt: '2026-05-19',
    description:
      'Coordinate schedules, prepare documents, answer inquiries, and keep office operations moving smoothly.',
    requirements: ['Scheduling', 'Microsoft Office', 'Customer service', 'Records management'],
    employerId: 'employer-9',
    employerEmail: 'adminjobs@northstar.example',
  },
];

export const initialApplications: Application[] = [
  {
    id: 'app-1',
    jobId: 'job-2',
    applicantId: 'profile-1',
    status: 'reviewing',
    appliedAt: '2026-06-03',
    coverLetter: 'I am interested in improving responsive app interfaces.',
  },
  {
    id: 'app-2',
    jobId: 'job-5',
    applicantId: 'profile-1',
    status: 'interview',
    appliedAt: '2026-06-01',
    coverLetter: 'My coursework includes testing Android and web builds.',
  },
];
