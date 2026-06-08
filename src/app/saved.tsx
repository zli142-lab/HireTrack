import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { JobCard } from '@/components/job-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';

export default function SavedScreen() {
  const { profile, applications, jobs, savedJobIds, toggleSavedJob } = usePortal();
  const savedJobs = jobs.filter((job) => savedJobIds.includes(job.id));

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>Saved Jobs</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Keep interesting roles ready for later review.
            </ThemedText>
          </View>

          {!profile ? (
            <LoginRequired message="Login to view jobs you have saved for later." />
          ) : savedJobs.length === 0 ? (
            <ThemedView type="backgroundElement" style={styles.emptyPanel}>
              <ThemedText type="smallBold">No saved jobs</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Save jobs from Home or Jobs to build your shortlist.
              </ThemedText>
            </ThemedView>
          ) : (
            savedJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                applied={applications.some((application) => application.jobId === job.id)}
                saved={savedJobIds.includes(job.id)}
                onOpen={() => router.push({ pathname: '/explore', params: { jobId: job.id } })}
                onSave={() => toggleSavedJob(job.id)}
              />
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
  pressed: {
    opacity: 0.75,
  },
});
