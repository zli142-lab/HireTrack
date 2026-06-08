import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StatusPill } from '@/components/status-pill';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';
import { supabase } from '@/lib/supabase';

export default function ApplicationsScreen() {
  const { applicationId } = useLocalSearchParams<{ applicationId?: string }>();
  const { profile, applications, jobs, updateApplicationStatus } = usePortal();

  const applicationRows = applications.map((application) => ({
    application,
    job: jobs.find((job) => job.id === application.jobId),
  }));
  const isEmployer = profile?.role === 'employer';
  const selectedRow = isEmployer
    ? applicationRows.find(({ application }) => application.id === applicationId)
    : undefined;

  async function openResume(resumeUrl: string) {
    if (resumeUrl.startsWith('http://') || resumeUrl.startsWith('https://')) {
      await Linking.openURL(resumeUrl);
      return;
    }

    const { data, error } = await supabase.storage.from('resumes').createSignedUrl(resumeUrl, 60 * 10);

    if (!error && data?.signedUrl) {
      await Linking.openURL(data.signedUrl);
    }
  }

  if (selectedRow) {
    const { application, job } = selectedRow;

    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            <Pressable onPress={() => router.push('/applications')}>
              <ThemedText style={styles.backText}>Back</ThemedText>
            </Pressable>

            <View style={styles.header}>
              <ThemedText style={styles.title}>Review applicant</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {job?.title ?? 'Unknown job'} - Applied {application.appliedAt}
              </ThemedText>
            </View>

            <ThemedView type="backgroundElement" style={styles.detailPanel}>
              <View style={styles.detailHeader}>
                <View style={styles.companyLogo}>
                  {application.applicantImageUrl ? (
                    <Image source={{ uri: application.applicantImageUrl }} style={styles.logoImage} contentFit="cover" />
                  ) : (
                    <ThemedText style={styles.companyLogoText}>{application.applicantName?.slice(0, 1) ?? 'C'}</ThemedText>
                  )}
                </View>
                <View style={styles.cardText}>
                  <ThemedText type="smallBold" style={styles.jobTitle}>
                    {application.applicantName ?? 'Candidate'}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {application.applicantEmail ?? 'Email unavailable'}
                  </ThemedText>
                </View>
                <StatusPill status={application.status} />
              </View>

              <InfoRow label="Job" value={job ? `${job.title} at ${job.company}` : 'Unknown job'} />
              <InfoRow label="Cover letter" value={application.coverLetter} />
              <InfoRow
                label="Resume"
                value={application.resumeUrl ? application.resumeUrl.split('/').pop() ?? application.resumeUrl : 'No resume uploaded'}
              />

              {application.resumeUrl ? (
                <Pressable
                  onPress={() => openResume(application.resumeUrl as string)}
                  style={({ pressed }) => [styles.resumeButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.resumeButtonText}>Open resume PDF</ThemedText>
                </Pressable>
              ) : (
                <ThemedText type="small" style={styles.warningText}>
                  This applicant did not attach a resume.
                </ThemedText>
              )}
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.detailPanel}>
              <ThemedText type="smallBold" style={styles.sectionTitle}>
                Update application status
              </ThemedText>
              <View style={styles.statusActions}>
                {(['reviewing', 'interview', 'offer', 'declined'] as const).map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => updateApplicationStatus(application.id, status)}
                    style={({ pressed }) => [
                      styles.statusButton,
                      status === 'declined' && styles.declineButton,
                      pressed && styles.pressed,
                    ]}>
                    <ThemedText style={[styles.statusButtonText, status === 'declined' && styles.declineButtonText]}>
                      {status}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </ThemedView>
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>{isEmployer ? 'Applications' : 'My Applications'}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {isEmployer
                ? 'Review applications received for your posted jobs.'
                : 'Track every job you applied to and monitor the next step.'}
            </ThemedText>
          </View>

          {!profile ? (
            <LoginRequired message="Login to view your job applications and status updates." />
          ) : applicationRows.length === 0 ? (
            <ThemedView type="backgroundElement" style={styles.emptyPanel}>
              <ThemedText type="smallBold">{isEmployer ? 'No applications received' : 'No applications yet'}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {isEmployer
                  ? 'Applications will appear here when candidates apply to your jobs.'
                  : 'Apply to jobs from the Jobs tab and they will appear here.'}
              </ThemedText>
            </ThemedView>
          ) : (
            applicationRows.map(({ application, job }, index) => (
              <Pressable
                key={application.id}
                disabled={!isEmployer}
                onPress={() => router.push({ pathname: '/applications', params: { applicationId: application.id } })}
                style={({ pressed }) => [pressed && styles.pressed]}>
                <ThemedView type="backgroundElement" style={styles.card}>
                <View style={styles.timeline}>
                  <View style={styles.timelineDot} />
                  {index < applicationRows.length - 1 && <View style={styles.timelineLine} />}
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardHeader}>
                    <View style={styles.companyLogo}>
                      {isEmployer && application.applicantImageUrl ? (
                        <Image source={{ uri: application.applicantImageUrl }} style={styles.logoImage} contentFit="cover" />
                      ) : (
                        <ThemedText style={styles.companyLogoText}>
                          {isEmployer
                            ? application.applicantName?.slice(0, 1) ?? 'C'
                            : job?.company.slice(0, 1) ?? 'J'}
                        </ThemedText>
                      )}
                    </View>
                    <View style={styles.cardText}>
                      <ThemedText type="smallBold" style={styles.jobTitle}>
                        {job?.title ?? 'Unknown job'}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {isEmployer
                          ? `${application.applicantName ?? 'Candidate'} - ${application.applicantEmail ?? 'Email unavailable'}`
                          : `${job?.company ?? 'Company unavailable'} - Applied ${application.appliedAt}`}
                      </ThemedText>
                      {isEmployer && (
                        <ThemedText type="small" themeColor="textSecondary">
                          Applied to {job?.title ?? 'Unknown job'} on {application.appliedAt}
                        </ThemedText>
                      )}
                    </View>
                    <StatusPill status={application.status} />
                  </View>
                  <ThemedText type="small" themeColor="textSecondary">
                    {application.coverLetter}
                  </ThemedText>
                  {isEmployer && (
                    <ThemedText type="small" themeColor="textSecondary">
                      Resume: {application.resumeUrl ? application.resumeUrl.split('/').pop() : 'No resume'}
                    </ThemedText>
                  )}
                </View>
                </ThemedView>
              </Pressable>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function LoginRequired({ message }: { message: string }) {
  return (
    <ThemedView type="backgroundElement" style={styles.emptyPanel}>
      <ThemedText type="smallBold">You are not logged in</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {message}
      </ThemedText>
      <Pressable onPress={() => router.push('/')} style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}>
        <ThemedText style={styles.loginButtonText}>Go to login</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <ThemedText type="code" style={styles.infoLabel}>
        {label}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.infoValue}>
        {value}
      </ThemedText>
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
    gap: Spacing.one,
  },
  title: {
    color: '#0F172A',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: 900,
  },
  emptyPanel: {
    borderRadius: 8,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  loginButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    backgroundColor: '#6D44E5',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontWeight: 900,
  },
  card: {
    borderRadius: 8,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  timeline: {
    alignItems: 'center',
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#6D44E5',
  },
  timelineLine: {
    flex: 1,
    width: 2,
    marginTop: 6,
    backgroundColor: '#E5E7F0',
  },
  cardBody: {
    flex: 1,
    gap: Spacing.three,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  companyLogo: {
    width: 54,
    height: 54,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EEE6FF',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  companyLogoText: {
    color: '#6D44E5',
    fontSize: 24,
    fontWeight: 900,
  },
  cardText: {
    flex: 1,
  },
  jobTitle: {
    color: '#10172A',
    fontSize: 17,
  },
  backText: {
    color: '#6D44E5',
    fontWeight: 900,
  },
  detailPanel: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  infoRow: {
    gap: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: '#E7EAF3',
    paddingTop: Spacing.three,
  },
  infoLabel: {
    color: '#7B8298',
    textTransform: 'uppercase',
  },
  infoValue: {
    lineHeight: 22,
  },
  resumeButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#6D44E5',
  },
  resumeButtonText: {
    color: '#FFFFFF',
    fontWeight: 900,
  },
  sectionTitle: {
    color: '#0F172A',
    fontSize: 18,
  },
  warningText: {
    color: '#B4232F',
  },
  statusActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statusButton: {
    minHeight: 36,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: '#EEE6FF',
  },
  statusButtonText: {
    color: '#6D44E5',
    fontWeight: 800,
    textTransform: 'capitalize',
  },
  declineButton: {
    backgroundColor: '#FFECEE',
  },
  declineButtonText: {
    color: '#B4232F',
  },
  pressed: {
    opacity: 0.75,
  },
});
