import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Job } from '@/data/portal-data';

type JobCardProps = {
  job: Job;
  applied: boolean;
  saved: boolean;
  onOpen: () => void;
  onSave: () => void;
};

export function JobCard({ job, applied, saved, onOpen, onSave }: JobCardProps) {
  return (
    <Pressable onPress={onOpen} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView type="backgroundElement" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.logo}>
          {job.employerImageUrl ? (
            <Image source={{ uri: job.employerImageUrl }} style={styles.logoImage} contentFit="cover" />
          ) : (
            <ThemedText style={styles.logoText}>{job.company.slice(0, 1)}</ThemedText>
          )}
        </View>
        <View style={styles.titleBlock}>
          <ThemedText type="smallBold" style={styles.jobTitle}>
            {job.title}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {job.company} - {job.location}
          </ThemedText>
        </View>
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        {job.description}
      </ThemedText>

      <View style={styles.metaRow}>
        <ThemedText type="code" style={styles.metaItem}>
          {job.jobType}
        </ThemedText>
        <ThemedText type="code" style={styles.metaItem}>
          {job.salary}
        </ThemedText>
        <ThemedText type="code" style={styles.metaItem}>
          {job.shiftSchedule}
        </ThemedText>
        <ThemedText type="code" style={styles.metaItem}>
          {job.category}
        </ThemedText>
      </View>

      <View style={styles.requirements}>
        {job.requirements.map((requirement) => (
          <View key={requirement} style={styles.skillChip}>
            <ThemedText type="small" style={styles.skillText}>
              {requirement}
            </ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onOpen}
          disabled={applied}
          style={({ pressed }) => [
            styles.primaryButton,
            applied && styles.disabledButton,
            pressed && !applied && styles.pressed,
          ]}>
          <ThemedText style={styles.primaryButtonText}>{applied ? 'Applied' : 'Apply'}</ThemedText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onSave}
          style={({ pressed }) => [styles.secondaryButton, saved && styles.savedButton, pressed && styles.pressed]}>
          <ThemedText style={[styles.secondaryButtonText, saved && styles.savedButtonText]}>
            {saved ? 'Saved' : 'Save'}
          </ThemedText>
        </Pressable>
      </View>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    padding: 18,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 42,
    height: 42,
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
  logoText: {
    color: '#6D44E5',
    fontWeight: 800,
    fontSize: 18,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  jobTitle: {
    fontSize: 17,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaItem: {
    overflow: 'hidden',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: '#FFFFFF',
    color: '#2E3842',
  },
  requirements: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#E9EDF2',
  },
  skillText: {
    color: '#34404D',
    fontSize: 12,
    lineHeight: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryButton: {
    minHeight: 42,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#6D44E5',
  },
  secondaryButton: {
    minHeight: 42,
    minWidth: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6D44E5',
  },
  disabledButton: {
    backgroundColor: '#9B8AE8',
  },
  savedButton: {
    backgroundColor: '#EEE6FF',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 800,
  },
  secondaryButtonText: {
    color: '#6D44E5',
    fontWeight: 800,
  },
  savedButtonText: {
    color: '#6D44E5',
  },
  pressed: {
    opacity: 0.75,
  },
});
