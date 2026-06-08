import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { JobCard } from '@/components/job-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';

const filters = [
  'All',
  'IT & Software',
  'Marketing',
  'Sales',
  'Design',
  'Finance',
  'Healthcare',
  'Education',
  'Engineering',
  'Administration',
];

const employerCategories = filters.filter((filter) => filter !== 'All');

export default function JobsScreen() {
  const { jobId, applyJobId, category } = useLocalSearchParams<{
    jobId?: string;
    applyJobId?: string;
    category?: string;
  }>();
  const {
    profile,
    jobs,
    applications,
    savedJobIds,
    toggleSavedJob,
    submitApplication,
    createJob,
    updateJob,
    deleteJob,
  } = usePortal();
  const [query, setQuery] = useState('');
  const activeFilter = filters.includes(category ?? '') ? category ?? 'All' : 'All';
  const [applyStep, setApplyStep] = useState<1 | 2>(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showJobForm, setShowJobForm] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobLocation, setNewJobLocation] = useState('');
  const [newJobType, setNewJobType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Internship'>('Full-time');
  const [newJobCategory, setNewJobCategory] = useState('IT & Software');
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobSchedule, setNewJobSchedule] = useState('');
  const [newJobDescription, setNewJobDescription] = useState('');
  const [newJobRequirements, setNewJobRequirements] = useState('');

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesFilter = activeFilter === 'All' || job.category === activeFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [job.title, job.company, job.location, job.category, job.requirements.join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, jobs, query]);

  const selectedJob = jobs.find((job) => job.id === jobId);
  const applyingJob = profile?.role === 'candidate' ? jobs.find((job) => job.id === applyJobId) : undefined;

  const employerJobs = jobs.filter(
    (job) => profile?.role === 'employer' && (job.employerId === profile.id || job.employerEmail === profile.email),
  );

  async function handleCreateJob() {
    if (!profile) {
      return;
    }

    await createJob({
      title: newJobTitle,
      company: profile.companyName || profile.fullName,
      location: newJobLocation,
      jobType: newJobType,
      category: newJobCategory,
      salary: newJobSalary,
      shiftSchedule: newJobSchedule,
      description: newJobDescription,
      requirements: newJobRequirements
        .split(',')
        .map((requirement) => requirement.trim())
        .filter(Boolean),
    });
    setShowJobForm(false);
    setNewJobTitle('');
    setNewJobLocation('');
    setNewJobSalary('');
    setNewJobSchedule('');
    setNewJobDescription('');
    setNewJobRequirements('');
  }

  async function handleSubmitApplication() {
    if (!applyingJob) {
      return;
    }

    setSubmitting(true);
    await submitApplication(applyingJob.id, message);
    setSubmitting(false);
    router.replace('/applications');
  }

  if (applyingJob) {
    const alreadyApplied = applications.some((application) => application.jobId === applyingJob.id);
    const canContinue = Boolean(profile?.resumeUrl) && !alreadyApplied;

    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            <Pressable onPress={() => router.push({ pathname: '/explore', params: { jobId: applyingJob.id } })}>
              <ThemedText style={styles.backText}>Back</ThemedText>
            </Pressable>
            <View style={styles.header}>
              <ThemedText style={styles.title}>Apply</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {applyingJob.title} at {applyingJob.company}
              </ThemedText>
            </View>

            {!profile ? (
              <ThemedView type="backgroundElement" style={styles.detailSection}>
                <ThemedText type="smallBold">Login required</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Login from the Home tab before applying.
                </ThemedText>
              </ThemedView>
            ) : applyStep === 1 ? (
              <ThemedView type="backgroundElement" style={styles.detailSection}>
                <ThemedText style={styles.detailSectionTitle}>Confirm your application</ThemedText>
                <ConfirmLine label="Full name" value={profile.fullName} />
                <ConfirmLine label="Email" value={profile.email} />
                <ConfirmLine
                  label="Resume"
                  value={profile.resumeUrl ? profile.resumeUrl.split('/').pop() ?? profile.resumeUrl : 'No resume uploaded'}
                />
                {!profile.resumeUrl && (
                  <ThemedText type="small" style={styles.warningText}>
                    Upload your resume PDF in Profile before applying.
                  </ThemedText>
                )}
                {alreadyApplied && (
                  <ThemedText type="small" style={styles.warningText}>
                    You already applied to this job.
                  </ThemedText>
                )}
              </ThemedView>
            ) : (
              <ThemedView type="backgroundElement" style={styles.detailSection}>
                <ThemedText style={styles.detailSectionTitle}>Message to Employer (Optional)</ThemedText>
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  textAlignVertical="top"
                  placeholder="Write a short note about why you are interested in this job."
                  placeholderTextColor="#7B8298"
                  style={styles.messageInput}
                />
              </ThemedView>
            )}
          </ScrollView>

          <View style={styles.footer}>
            {applyStep === 1 ? (
              <Pressable
                disabled={!canContinue}
                onPress={() => setApplyStep(2)}
                style={({ pressed }) => [styles.footerButton, !canContinue && styles.disabledButton, pressed && styles.pressed]}>
                <ThemedText style={styles.footerButtonText}>Next</ThemedText>
              </Pressable>
            ) : (
              <Pressable
                disabled={submitting}
                onPress={handleSubmitApplication}
                style={({ pressed }) => [styles.footerButton, submitting && styles.disabledButton, pressed && styles.pressed]}>
                <ThemedText style={styles.footerButtonText}>{submitting ? 'Submitting...' : 'Submit application'}</ThemedText>
              </Pressable>
            )}
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (profile?.role === 'employer') {
    if (selectedJob && (selectedJob.employerId === profile.id || selectedJob.employerEmail === profile.email)) {
      return (
        <EmployerJobDetail
          job={selectedJob}
          onSave={updateJob}
          onDelete={deleteJob}
        />
      );
    }

    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.headerWithAction}>
              <View style={styles.header}>
                <ThemedText style={styles.title}>Employer Jobs</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Manage the job postings connected to your employer account.
                </ThemedText>
              </View>
              <Pressable
                onPress={() => setShowJobForm((current) => !current)}
                style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
                <ThemedText style={styles.addButtonText}>{showJobForm ? 'Close' : 'Add Job'}</ThemedText>
              </Pressable>
            </View>

            {showJobForm && (
              <ThemedView type="backgroundElement" style={styles.detailSection}>
                <ThemedText style={styles.detailSectionTitle}>Add new job</ThemedText>
                <FormField label="Job title" value={newJobTitle} onChangeText={setNewJobTitle} />
                <FormField label="Location" value={newJobLocation} onChangeText={setNewJobLocation} />
                <FormField label="Pay" value={newJobSalary} onChangeText={setNewJobSalary} />
                <FormField label="Shift and schedule" value={newJobSchedule} onChangeText={setNewJobSchedule} />
                <View style={styles.formGrid}>
                  {(['Full-time', 'Part-time', 'Contract', 'Internship'] as const).map((type) => (
                    <Pressable
                      key={type}
                      onPress={() => setNewJobType(type)}
                      style={[styles.choiceButton, newJobType === type && styles.choiceButtonActive]}>
                      <ThemedText style={[styles.choiceText, newJobType === type && styles.choiceTextActive]}>
                        {type}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                  {employerCategories.map((category) => (
                    <Pressable
                      key={category}
                      onPress={() => setNewJobCategory(category)}
                      style={[styles.filterButton, newJobCategory === category && styles.filterButtonActive]}>
                      <ThemedText style={[styles.filterText, newJobCategory === category && styles.filterTextActive]}>
                        {category}
                      </ThemedText>
                    </Pressable>
                  ))}
                </ScrollView>
                <FormField label="Full description" value={newJobDescription} onChangeText={setNewJobDescription} multiline />
                <FormField
                  label="Requirements"
                  value={newJobRequirements}
                  onChangeText={setNewJobRequirements}
                  placeholder="Comma-separated requirements"
                />
                <Pressable onPress={handleCreateJob} style={({ pressed }) => [styles.footerButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.footerButtonText}>Post job</ThemedText>
                </Pressable>
              </ThemedView>
            )}

            {employerJobs.length === 0 ? (
              <ThemedView type="backgroundElement" style={styles.detailSection}>
                <ThemedText type="smallBold">No jobs posted yet</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Add your first job posting to start receiving applications.
                </ThemedText>
              </ThemedView>
            ) : (
              employerJobs.map((job) => {
                const count = applications.filter((application) => application.jobId === job.id).length;
                return (
                  <ThemedView key={job.id} type="backgroundElement" style={styles.employerJobCard}>
                    <View style={styles.employerJobText}>
                      <ThemedText type="smallBold" style={styles.employerJobTitle}>
                        {job.title}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {job.location} - {job.salary} - {job.jobType}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {count} application{count === 1 ? '' : 's'} received
                      </ThemedText>
                    </View>
                    <Pressable onPress={() => router.push({ pathname: '/explore', params: { jobId: job.id } })}>
                      <ThemedText style={styles.backText}>View</ThemedText>
                    </Pressable>
                  </ThemedView>
                );
              })
            )}
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (selectedJob) {
    const applied = applications.some((application) => application.jobId === selectedJob.id);
    const saved = savedJobIds.includes(selectedJob.id);

    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            <Pressable onPress={() => router.push('/explore')}>
              <ThemedText style={styles.backText}>Back</ThemedText>
            </Pressable>

            <ThemedView type="backgroundElement" style={styles.detailHero}>
              <View style={styles.detailLogo}>
                {selectedJob.employerImageUrl ? (
                  <Image source={{ uri: selectedJob.employerImageUrl }} style={styles.detailLogoImage} contentFit="cover" />
                ) : (
                  <ThemedText style={styles.detailLogoText}>{selectedJob.company.slice(0, 1)}</ThemedText>
                )}
              </View>
              <View style={styles.detailHeroText}>
                <ThemedText style={styles.detailTitle}>{selectedJob.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {selectedJob.company} - {selectedJob.location}
                </ThemedText>
              </View>
              <Pressable onPress={() => toggleSavedJob(selectedJob.id)} style={styles.saveButton}>
                <ThemedText style={[styles.saveButtonText, saved && styles.saveButtonTextActive]}>
                  {saved ? 'Saved' : 'Save'}
                </ThemedText>
              </Pressable>
            </ThemedView>

            <View style={styles.infoGrid}>
              <InfoTile label="Pay" value={selectedJob.salary} />
              <InfoTile label="Job type" value={selectedJob.jobType} />
              <InfoTile label="Shift and schedule" value={selectedJob.shiftSchedule} />
              <InfoTile label="Category" value={selectedJob.category} />
            </View>

            <ThemedView type="backgroundElement" style={styles.detailSection}>
              <ThemedText style={styles.detailSectionTitle}>Job description</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
                {selectedJob.description}
              </ThemedText>
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.detailSection}>
              <ThemedText style={styles.detailSectionTitle}>Requirements</ThemedText>
              {selectedJob.requirements.map((requirement) => (
                <View key={requirement} style={styles.requirementRow}>
                  <View style={styles.bullet} />
                  <ThemedText type="small" themeColor="textSecondary" style={styles.requirementText}>
                    {requirement}
                  </ThemedText>
                </View>
              ))}
            </ThemedView>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              disabled={applied}
              onPress={() => router.push({ pathname: '/explore', params: { applyJobId: selectedJob.id } })}
              style={({ pressed }) => [styles.footerButton, applied && styles.disabledButton, pressed && styles.pressed]}>
              <ThemedText style={styles.footerButtonText}>{applied ? 'Already applied' : 'Apply now'}</ThemedText>
            </Pressable>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>
              Browse jobs
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Search listings, save opportunities, and submit mock applications.
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.searchPanel}>
            <View style={styles.searchBox}>
              <ThemedText style={styles.searchIcon}>Q</ThemedText>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by title, company, skill, or location"
                placeholderTextColor="#7B8298"
                style={styles.searchInput}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {filters.map((filter) => (
                <Pressable
                  key={filter}
                  accessibilityRole="button"
                  onPress={() => router.setParams({ category: filter === 'All' ? undefined : filter })}
                  style={({ pressed }) => [
                    styles.filterButton,
                    activeFilter === filter && styles.filterButtonActive,
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText
                    style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                    {filter}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </ThemedView>

          <View style={styles.resultsHeader}>
            <ThemedText type="smallBold">{filteredJobs.length} matching jobs</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {savedJobIds.length} saved
            </ThemedText>
          </View>

          {filteredJobs.map((job) => {
            const applied = applications.some((application) => application.jobId === job.id);
            const saved = savedJobIds.includes(job.id);

            return (
              <JobCard
                key={job.id}
                job={job}
                applied={applied}
                saved={saved}
                onOpen={() => router.push({ pathname: '/explore', params: { jobId: job.id } })}
                onSave={() => toggleSavedJob(job.id)}
              />
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <ThemedView type="backgroundElement" style={styles.infoTile}>
      <ThemedText type="code" style={styles.infoLabel}>
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.infoValue}>
        {value}
      </ThemedText>
    </ThemedView>
  );
}

function EmployerJobDetail({
  job,
  onSave,
  onDelete,
}: {
  job: NonNullable<ReturnType<typeof usePortal>['jobs'][number]>;
  onSave: (
    jobId: string,
    payload: Pick<
      NonNullable<ReturnType<typeof usePortal>['jobs'][number]>,
      'title' | 'company' | 'location' | 'jobType' | 'category' | 'salary' | 'shiftSchedule' | 'description' | 'requirements'
    >,
  ) => Promise<void>;
  onDelete: (jobId: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(job.title);
  const [company, setCompany] = useState(job.company);
  const [location, setLocation] = useState(job.location);
  const [salary, setSalary] = useState(job.salary);
  const [shiftSchedule, setShiftSchedule] = useState(job.shiftSchedule);
  const [description, setDescription] = useState(job.description);
  const [requirements, setRequirements] = useState(job.requirements.join(', '));
  const [jobType, setJobType] = useState(job.jobType);
  const [category, setCategory] = useState(job.category);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(job.id, {
      title,
      company,
      location,
      salary,
      shiftSchedule,
      description,
      jobType,
      category,
      requirements: requirements
        .split(',')
        .map((requirement) => requirement.trim())
        .filter(Boolean),
    });
    setSaving(false);
  }

  async function handleDelete() {
    setDeleting(true);
    await onDelete(job.id);
    setDeleting(false);
    router.replace('/explore');
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable onPress={() => router.push('/explore')}>
            <ThemedText style={styles.backText}>Back</ThemedText>
          </Pressable>

          <View style={styles.header}>
            <ThemedText style={styles.title}>Edit job</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Update the posting candidates see in the Jobs tab.
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.detailSection}>
            <FormField label="Job title" value={title} onChangeText={setTitle} />
            <FormField label="Company" value={company} onChangeText={setCompany} />
            <FormField label="Location" value={location} onChangeText={setLocation} />
            <FormField label="Pay" value={salary} onChangeText={setSalary} />
            <FormField label="Shift and schedule" value={shiftSchedule} onChangeText={setShiftSchedule} />
            <View style={styles.formGrid}>
              {(['Full-time', 'Part-time', 'Contract', 'Internship'] as const).map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setJobType(type)}
                  style={[styles.choiceButton, jobType === type && styles.choiceButtonActive]}>
                  <ThemedText style={[styles.choiceText, jobType === type && styles.choiceTextActive]}>
                    {type}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {employerCategories.map((nextCategory) => (
                <Pressable
                  key={nextCategory}
                  onPress={() => setCategory(nextCategory)}
                  style={[styles.filterButton, category === nextCategory && styles.filterButtonActive]}>
                  <ThemedText style={[styles.filterText, category === nextCategory && styles.filterTextActive]}>
                    {nextCategory}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
            <FormField label="Full description" value={description} onChangeText={setDescription} multiline />
            <FormField
              label="Requirements"
              value={requirements}
              onChangeText={setRequirements}
              placeholder="Comma-separated requirements"
            />
          </ThemedView>

          <View style={styles.managementActions}>
            <Pressable
              disabled={saving}
              onPress={handleSave}
              style={({ pressed }) => [styles.footerButton, saving && styles.disabledButton, pressed && styles.pressed]}>
              <ThemedText style={styles.footerButtonText}>{saving ? 'Saving...' : 'Save changes'}</ThemedText>
            </Pressable>
            {confirmDelete ? (
              <ThemedView type="backgroundElement" style={styles.deleteConfirmPanel}>
                <ThemedText type="smallBold" style={styles.deleteConfirmTitle}>
                  Delete this job posting?
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  This removes the posting and related applications from the portal.
                </ThemedText>
                <View style={styles.deleteConfirmActions}>
                  <Pressable
                    disabled={deleting}
                    onPress={() => setConfirmDelete(false)}
                    style={({ pressed }) => [styles.cancelDeleteButton, pressed && styles.pressed]}>
                    <ThemedText style={styles.cancelDeleteText}>Cancel</ThemedText>
                  </Pressable>
                  <Pressable
                    disabled={deleting}
                    onPress={handleDelete}
                    style={({ pressed }) => [styles.deleteButton, deleting && styles.disabledButton, pressed && styles.pressed]}>
                    <ThemedText style={styles.deleteButtonText}>{deleting ? 'Deleting...' : 'Delete'}</ThemedText>
                  </Pressable>
                </View>
              </ThemedView>
            ) : (
              <Pressable onPress={() => setConfirmDelete(true)} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
                <ThemedText style={styles.deleteButtonText}>Delete job posting</ThemedText>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function ConfirmLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.confirmLine}>
      <ThemedText type="code" style={styles.confirmLabel}>
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.confirmValue}>
        {value}
      </ThemedText>
    </View>
  );
}

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.formField}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#7B8298"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.formInput, multiline && styles.formTextArea]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: 18,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + 110,
    gap: Spacing.three,
  },
  header: {
    flex: 1,
    gap: Spacing.one,
  },
  headerWithAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  title: {
    color: '#0F172A',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: 900,
  },
  searchPanel: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  searchBox: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4EF',
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: '#FFFFFF',
  },
  searchIcon: {
    color: '#6D7388',
    fontSize: 24,
    fontWeight: 300,
  },
  searchInput: {
    flex: 1,
    color: '#10172A',
    fontSize: 16,
  },
  filterRow: {
    gap: Spacing.two,
  },
  filterButton: {
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    backgroundColor: '#EEF0F8',
  },
  filterButtonActive: {
    backgroundColor: '#6D44E5',
  },
  filterText: {
    color: '#10172A',
    fontWeight: 800,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.three,
  },
  addButton: {
    minHeight: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    backgroundColor: '#6D44E5',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 900,
  },
  formField: {
    gap: Spacing.two,
  },
  formInput: {
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4EF',
    paddingHorizontal: Spacing.three,
    color: '#10172A',
    backgroundColor: '#FFFFFF',
    fontSize: 16,
  },
  formTextArea: {
    minHeight: 130,
    paddingVertical: Spacing.three,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  choiceButton: {
    minHeight: 38,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: '#EEF0F8',
  },
  choiceButtonActive: {
    backgroundColor: '#6D44E5',
  },
  choiceText: {
    color: '#10172A',
    fontWeight: 800,
  },
  choiceTextActive: {
    color: '#FFFFFF',
  },
  employerJobCard: {
    borderRadius: 8,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  employerJobText: {
    flex: 1,
    gap: Spacing.one,
  },
  employerJobTitle: {
    color: '#0F172A',
    fontSize: 18,
  },
  managementActions: {
    gap: Spacing.two,
  },
  deleteButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F0B8BE',
    backgroundColor: '#FFF4F5',
  },
  deleteButtonText: {
    color: '#B4232F',
    fontSize: 16,
    fontWeight: 900,
  },
  deleteConfirmPanel: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: '#F0B8BE',
  },
  deleteConfirmTitle: {
    color: '#B4232F',
  },
  deleteConfirmActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  cancelDeleteButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D8DCE8',
    backgroundColor: '#FFFFFF',
  },
  cancelDeleteText: {
    color: '#4B5563',
    fontSize: 16,
    fontWeight: 900,
  },
  backText: {
    color: '#6D44E5',
    fontWeight: 900,
  },
  detailHero: {
    borderRadius: 8,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  detailLogo: {
    width: 66,
    height: 66,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EEE6FF',
  },
  detailLogoImage: {
    width: '100%',
    height: '100%',
  },
  detailLogoText: {
    color: '#6D44E5',
    fontSize: 30,
    fontWeight: 900,
  },
  detailHeroText: {
    flex: 1,
    gap: Spacing.one,
  },
  detailTitle: {
    color: '#0F172A',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: 900,
  },
  saveButton: {
    minHeight: 40,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: '#F0EBFF',
  },
  saveButtonText: {
    color: '#7B8298',
    fontWeight: 900,
  },
  saveButtonTextActive: {
    color: '#6D44E5',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  infoTile: {
    width: '48%',
    minHeight: 86,
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  infoLabel: {
    color: '#7B8298',
    textTransform: 'uppercase',
  },
  infoValue: {
    color: '#0F172A',
  },
  detailSection: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  detailSectionTitle: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: 900,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
  },
  requirementRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6D44E5',
  },
  requirementText: {
    flex: 1,
  },
  confirmLine: {
    gap: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: '#E7EAF3',
    paddingTop: Spacing.three,
  },
  confirmLabel: {
    color: '#7B8298',
    textTransform: 'uppercase',
  },
  confirmValue: {
    color: '#0F172A',
  },
  warningText: {
    color: '#D22D3D',
  },
  messageInput: {
    minHeight: 180,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4EF',
    padding: Spacing.three,
    color: '#10172A',
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    lineHeight: 24,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: BottomTabInset + 86,
    alignItems: 'center',
    padding: Spacing.three,
    backgroundColor: '#F7F8F6',
  },
  footerButton: {
    width: '100%',
    maxWidth: MaxContentWidth,
    minHeight: 54,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6D44E5',
  },
  footerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 900,
  },
  disabledButton: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.75,
  },
});
