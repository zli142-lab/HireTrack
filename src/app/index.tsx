import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';
import { UserRole } from '@/data/portal-data';

const categories = [
  { label: 'IT & Software', mark: '</>', color: '#DDF0FF', textColor: '#1471BD' },
  { label: 'Marketing', mark: '|||', color: '#DDF8EC', textColor: '#18A579' },
  { label: 'Sales', mark: '[]', color: '#FFF0CF', textColor: '#D68A00' },
  { label: 'Design', mark: '/\\', color: '#EEE4FF', textColor: '#6A42E8' },
  { label: 'Finance', mark: '$', color: '#E7F7E8', textColor: '#248A3D' },
  { label: 'Healthcare', mark: '+', color: '#FFE7EA', textColor: '#D22D3D' },
  { label: 'Education', mark: 'A+', color: '#E7F0FF', textColor: '#2F67D8' },
  { label: 'Engineering', mark: 'EN', color: '#F0F2F5', textColor: '#4B5563' },
  { label: 'Administration', mark: 'ID', color: '#F8E9FF', textColor: '#9D37C8' },
];

const companyPalette = ['#EEF5FF', '#FFF3E6', '#F4F0FF'];

function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return 'U';
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function HomeScreen() {
  const {
    profile,
    jobs,
    savedJobIds,
    authLoading,
    authMessage,
    isAuthConfigured,
    signIn,
    register,
    toggleSavedJob,
  } = usePortal();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('candidate');
  const [query, setQuery] = useState('');

  const recommendedJobs = useMemo(
    () =>
      jobs.filter((job) =>
        query.trim().length === 0
          ? true
          : [job.title, job.company, job.category, job.location].join(' ').toLowerCase().includes(query.toLowerCase()),
      ),
    [jobs, query],
  );

  async function handleSubmit() {
    if (authMode === 'login') {
      await signIn({ email, password });
      return;
    }

    await register({ fullName, email, password, role });
  }

  if (!profile) {
    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.brandHeader}>
              <View style={styles.brandTile}>
                <ThemedText style={styles.brandTileText}>H</ThemedText>
              </View>
              <View style={styles.headerCopy}>
                <ThemedText type="small" themeColor="textSecondary">
                  Welcome to HireTrack
                </ThemedText>
                <ThemedText type="subtitle" style={styles.screenTitle}>
                  Find work faster
                </ThemedText>
              </View>
            </View>

            <ThemedView type="backgroundElement" style={styles.authPanel}>
              {!isAuthConfigured && (
                <ThemedView style={styles.notice}>
                  <ThemedText type="smallBold" style={styles.noticeTitle}>
                    Supabase setup needed
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Add your project URL and anon key before registration or login will work.
                  </ThemedText>
                </ThemedView>
              )}

              <View style={styles.segmented}>
                <SegmentButton active={authMode === 'login'} label="Login" onPress={() => setAuthMode('login')} />
                <SegmentButton active={authMode === 'register'} label="Register" onPress={() => setAuthMode('register')} />
              </View>
              {authMode === 'register' && <Field label="Full name" value={fullName} onChangeText={setFullName} />}
              <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
              <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
              {authMode === 'register' && (
                <View style={styles.roleRow}>
                  <SegmentButton active={role === 'candidate'} label="Candidate" onPress={() => setRole('candidate')} />
                  <SegmentButton active={role === 'employer'} label="Employer" onPress={() => setRole('employer')} />
                </View>
              )}
              {authMessage && (
                <ThemedText type="small" style={styles.authMessage}>
                  {authMessage}
                </ThemedText>
              )}
              <Pressable
                disabled={authLoading || !isAuthConfigured}
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.primaryButton,
                  (authLoading || !isAuthConfigured) && styles.disabledButton,
                  pressed && styles.pressed,
                ]}>
                <ThemedText style={styles.primaryButtonText}>
                  {authLoading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create account'}
                </ThemedText>
              </Pressable>
            </ThemedView>
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (profile.role === 'employer') {
    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.brandHeader}>
              <View style={styles.brandTile}>
                <ThemedText style={styles.brandTileText}>H</ThemedText>
              </View>
              <View style={styles.headerCopy}>
                <ThemedText type="small" themeColor="textSecondary">
                  Employer workspace
                </ThemedText>
                <ThemedText type="subtitle" style={styles.screenTitle}>
                  Welcome, {profile.fullName.split(' ')[0]}
                </ThemedText>
              </View>
            </View>

            <ThemedView type="backgroundElement" style={styles.authPanel}>
              <ThemedText style={styles.employerSectionTitle}>Manage your hiring portal</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Use the employer tabs to post jobs, review applications, and update your company profile.
              </ThemedText>
              <View style={styles.employerActions}>
                <Pressable
                  onPress={() => router.push('/explore')}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.primaryButtonText}>Jobs</ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/applications')}
                  style={({ pressed }) => [styles.secondaryActionButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.secondaryActionText}>Applications</ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/profile')}
                  style={({ pressed }) => [styles.secondaryActionButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.secondaryActionText}>Profile</ThemedText>
                </Pressable>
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
          <View style={styles.topBar}>
            <ThemedText type="smallBold" style={styles.brandText}>
              HireTrack
            </ThemedText>
            <View style={styles.topActions}>
              <View style={styles.initialsAvatar}>
                {profile.profileImageUrl ? (
                  <Image source={{ uri: profile.profileImageUrl }} style={styles.initialsAvatarImage} contentFit="cover" />
                ) : (
                  <ThemedText style={styles.initialsText}>{getInitials(profile.fullName)}</ThemedText>
                )}
              </View>
            </View>
          </View>

          <View style={styles.heroCopy}>
            <ThemedText style={styles.greeting}>Good Morning, {profile.fullName.split(' ')[0]}</ThemedText>
            <ThemedText style={styles.homeTitle}>Find your dream job</ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.searchBox}>
            <ThemedText style={styles.searchIcon}>Q</ThemedText>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Job title, keywords or company"
              placeholderTextColor="#7B8298"
              style={styles.searchInput}
            />
            <ThemedText style={styles.filterIcon}>=</ThemedText>
          </ThemedView>

          <View style={styles.heroCard}>
            <View style={styles.heroCardText}>
              <ThemedText style={styles.heroTitle}>
                Find the right job{'\n'}for <ThemedText style={styles.heroTitleAccent}>your future</ThemedText>
              </ThemedText>
              <ThemedText type="small" style={styles.heroSubtitle}>
                Explore curated openings from top employers.
              </ThemedText>
              <Pressable
                onPress={() => router.push('/explore')}
                style={({ pressed }) => [styles.heroButton, pressed && styles.pressed]}>
                <ThemedText style={styles.heroButtonText}>Explore Jobs</ThemedText>
              </Pressable>
            </View>
            <Image source={require('@/assets/images/job-hero.png')} style={styles.heroImage} contentFit="cover" />
          </View>

          <SectionHeader title="Popular Categories" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {categories.map((category) => (
              <Pressable
                key={category.label}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/explore', params: { category: category.label } })}
                style={({ pressed }) => [styles.categoryItem, pressed && styles.pressed]}>
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <ThemedText style={[styles.categoryMark, { color: category.textColor }]}>
                    {category.mark}
                  </ThemedText>
                </View>
                <ThemedText type="small" style={styles.categoryLabel}>
                  {category.label}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>

          <SectionHeader title="Recommended Jobs" />
          <View style={styles.jobList}>
            {recommendedJobs.slice(0, 3).map((job, index) => {
              const saved = savedJobIds.includes(job.id);

              return (
                <ThemedView key={job.id} type="backgroundElement" style={styles.recommendedCard}>
                  <Pressable
                    onPress={() => router.push({ pathname: '/explore', params: { jobId: job.id } })}
                    style={[styles.recommendedPressArea, { opacity: 1 }]}>
                    <View style={[styles.companyLogo, { backgroundColor: companyPalette[index % companyPalette.length] }]}>
                      {job.employerImageUrl ? (
                        <Image source={{ uri: job.employerImageUrl }} style={styles.companyLogoImage} contentFit="cover" />
                      ) : (
                        <ThemedText style={styles.companyLogoText}>{job.company.slice(0, 1)}</ThemedText>
                      )}
                    </View>
                    <View style={styles.recommendedText}>
                      <ThemedText type="smallBold" style={styles.recommendedTitle}>
                        {job.title}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {job.company} - {job.location}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {job.salary} - {job.jobType}
                      </ThemedText>
                    </View>
                  </Pressable>
                  <Pressable onPress={() => toggleSavedJob(job.id)} style={styles.bookmarkButton}>
                    <ThemedText style={[styles.bookmarkText, saved && styles.bookmarkTextActive]}>
                      {saved ? 'S' : 'B'}
                    </ThemedText>
                  </Pressable>
                  <View style={styles.newPill}>
                    <ThemedText style={styles.newPillText}>New</ThemedText>
                  </View>
                </ThemedView>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
    </View>
  );
}

function SegmentButton({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.segmentButton, active && styles.segmentActive, pressed && styles.pressed]}>
      <ThemedText style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</ThemedText>
    </Pressable>
  );
}

function Field({
  label,
  value,
  onChangeText,
  keyboardType,
  secureTextEntry,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address';
  secureTextEntry?: boolean;
}) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        style={styles.input}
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
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + 110,
    gap: 22,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  brandTile: {
    width: 58,
    height: 58,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6D44E5',
  },
  brandTileText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 900,
  },
  headerCopy: {
    flex: 1,
  },
  screenTitle: {
    lineHeight: 38,
  },
  authPanel: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  notice: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7B35C',
    padding: Spacing.three,
    gap: Spacing.one,
    backgroundColor: '#FFF8E9',
  },
  noticeTitle: {
    color: '#7A5516',
  },
  segmented: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  segmentButton: {
    minHeight: 38,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#EEF0F8',
  },
  segmentActive: {
    backgroundColor: '#6D44E5',
  },
  segmentText: {
    color: '#10172A',
    fontWeight: 800,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  field: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4EF',
    paddingHorizontal: Spacing.three,
    color: '#10172A',
    backgroundColor: '#FFFFFF',
    fontSize: 16,
  },
  primaryButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#6D44E5',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 800,
  },
  disabledButton: {
    opacity: 0.55,
  },
  authMessage: {
    color: '#D22D3D',
  },
  employerActions: {
    gap: Spacing.two,
  },
  employerSectionTitle: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: 900,
  },
  secondaryActionButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6D44E5',
    backgroundColor: '#FFFFFF',
  },
  secondaryActionText: {
    color: '#6D44E5',
    fontWeight: 900,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandText: {
    color: '#0F172A',
    fontSize: 18,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  initialsAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EEE6FF',
  },
  initialsAvatarImage: {
    width: '100%',
    height: '100%',
  },
  initialsText: {
    color: '#6D44E5',
    fontWeight: 900,
    fontSize: 18,
  },
  heroCopy: {
    gap: 8,
  },
  greeting: {
    color: '#737991',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 500,
  },
  homeTitle: {
    color: '#0F172A',
    fontSize: 42,
    lineHeight: 48,
    fontWeight: 900,
  },
  searchBox: {
    minHeight: 76,
    borderRadius: 8,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    shadowColor: '#445',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  searchIcon: {
    color: '#6D7388',
    fontSize: 30,
    fontWeight: 300,
  },
  searchInput: {
    flex: 1,
    color: '#10172A',
    fontSize: 17,
  },
  filterIcon: {
    color: '#4F566B',
    fontSize: 28,
    fontWeight: 900,
  },
  heroCard: {
    minHeight: 230,
    borderRadius: 8,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: '#EEE6FF',
  },
  heroCardText: {
    zIndex: 1,
    flex: 1,
    padding: 22,
    gap: 14,
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#10172A',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 900,
  },
  heroTitleAccent: {
    color: '#6D44E5',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 900,
  },
  heroSubtitle: {
    color: '#737991',
    fontSize: 16,
    lineHeight: 24,
  },
  heroButton: {
    width: 142,
    minHeight: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6D44E5',
  },
  heroButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 800,
  },
  heroImage: {
    position: 'absolute',
    right: -28,
    bottom: 0,
    width: '62%',
    height: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: '#10172A',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 900,
  },
  categoryRow: {
    gap: 22,
    paddingRight: Spacing.three,
  },
  categoryItem: {
    width: 112,
    alignItems: 'center',
    gap: 10,
  },
  categoryIcon: {
    width: 82,
    height: 82,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryMark: {
    fontSize: 22,
    fontWeight: 900,
  },
  categoryLabel: {
    color: '#10172A',
    textAlign: 'center',
  },
  jobList: {
    gap: Spacing.three,
  },
  recommendedCard: {
    minHeight: 116,
    borderRadius: 8,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    shadowColor: '#475569',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  recommendedPressArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  companyLogo: {
    width: 68,
    height: 68,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  companyLogoImage: {
    width: '100%',
    height: '100%',
  },
  companyLogoText: {
    color: '#0F172A',
    fontSize: 30,
    fontWeight: 900,
  },
  recommendedText: {
    flex: 1,
    gap: 3,
  },
  recommendedTitle: {
    color: '#10172A',
    fontSize: 19,
  },
  bookmarkButton: {
    position: 'absolute',
    top: 18,
    right: 18,
  },
  bookmarkText: {
    color: '#9AA1B5',
    fontSize: 20,
    fontWeight: 900,
  },
  bookmarkTextActive: {
    color: '#6D44E5',
  },
  newPill: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EEE6FF',
  },
  newPillText: {
    color: '#6D44E5',
    fontWeight: 800,
  },
  pressed: {
    opacity: 0.75,
  },
});
