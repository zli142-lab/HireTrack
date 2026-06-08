import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';
import { Profile } from '@/data/portal-data';
import { supabase } from '@/lib/supabase';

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

export default function ProfileScreen() {
  const { profile, authLoading, authMessage, signOut, updateProfile } = usePortal();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>Profile</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Manage the details employers see in your portal profile.
            </ThemedText>
          </View>

          {!profile ? (
            <ThemedView type="backgroundElement" style={styles.panel}>
              <ThemedText type="smallBold">You are not logged in</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Use the Home tab to login or create an account.
              </ThemedText>
            </ThemedView>
          ) : (
            <>
              <ThemedView type="backgroundElement" style={styles.profileHeader}>
                <ProfileAvatar
                  fullName={profile.role === 'employer' ? profile.companyName || profile.fullName : profile.fullName}
                  imageUrl={profile.profileImageUrl}
                  size={76}
                />
                <View style={styles.profileHeaderText}>
                  <ThemedText style={styles.name}>
                    {profile.role === 'employer' ? profile.companyName || profile.fullName : profile.fullName}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {profile.email}
                  </ThemedText>
                  <ThemedText type="small" style={styles.roleText}>
                    {profile.role}
                  </ThemedText>
                </View>
                <Pressable
                  disabled={authLoading}
                  onPress={signOut}
                  style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.signOutText}>Sign out</ThemedText>
                </Pressable>
              </ThemedView>

              <ThemedView type="backgroundElement" style={styles.panel}>
                <ProfileEditor profile={profile} authLoading={authLoading} onSave={updateProfile} />
                {authMessage && (
                  <ThemedText type="small" style={styles.authMessage}>
                    {authMessage}
                  </ThemedText>
                )}
              </ThemedView>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function ProfileEditor({
  profile,
  authLoading,
  onSave,
}: {
  profile: Profile;
  authLoading: boolean;
  onSave: (updates: {
    fullName: string;
    headline: string;
    location: string;
    skills: string[];
    resumeUrl: string;
    profileImageUrl?: string;
    companyName?: string;
  }) => Promise<void>;
}) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [headline, setHeadline] = useState(profile.headline);
  const [location, setLocation] = useState(profile.location);
  const [skills, setSkills] = useState(profile.skills.join(', '));
  const [resumeUrl, setResumeUrl] = useState(profile.resumeUrl ?? '');
  const [profileImageUrl, setProfileImageUrl] = useState(profile.profileImageUrl ?? '');
  const [companyName, setCompanyName] = useState(profile.companyName ?? '');
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  async function uriToArrayBuffer(uri: string) {
    const response = await fetch(uri);
    return response.arrayBuffer();
  }

  function getUploadErrorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback;
  }

  function safeFileName(name: string) {
    return name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  }

  async function pickResume() {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      setUploadMessage('Uploading resume...');
      try {
        const asset = result.assets[0];
        const path = `${profile.id}/${Date.now()}-${safeFileName(asset.name)}`;
        const fileBody = asset.file ?? (await uriToArrayBuffer(asset.uri));
        const { error } = await supabase.storage.from('resumes').upload(path, fileBody, {
          contentType: 'application/pdf',
          upsert: true,
        });

        if (error) {
          setUploadMessage(
            error.message.toLowerCase().includes('bucket')
              ? 'Resume storage is not ready. Run supabase/storage-migration.sql in Supabase SQL Editor.'
              : error.message,
          );
          return;
        }

        setResumeUrl(path);
        setUploadMessage('Resume uploaded. Save profile to keep it.');
      } catch (error) {
        setUploadMessage(getUploadErrorMessage(error, 'Resume upload failed. Please choose another PDF and try again.'));
      }
    }
  }

  async function pickProfileImage() {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'image/*',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      setUploadMessage('Uploading profile image...');
      try {
        const asset = result.assets[0];
        const path = `${profile.id}/${Date.now()}-${safeFileName(asset.name)}`;
        const fileBody = asset.file ?? (await uriToArrayBuffer(asset.uri));
        const contentType = asset.mimeType ?? 'image/jpeg';
        const { error } = await supabase.storage.from('profile-images').upload(path, fileBody, {
          contentType,
          upsert: true,
        });

        if (error) {
          setUploadMessage(
            error.message.toLowerCase().includes('bucket')
              ? 'Profile image storage is not ready. Run the profile image SQL migration in Supabase SQL Editor.'
              : error.message,
          );
          return;
        }

        const { data } = supabase.storage.from('profile-images').getPublicUrl(path);
        setProfileImageUrl(data.publicUrl);
        setUploadMessage('Profile image uploaded. Save profile to keep it.');
      } catch (error) {
        setUploadMessage(getUploadErrorMessage(error, 'Profile image upload failed. Please choose another image and try again.'));
      }
    }
  }

  async function handleSave() {
    await onSave({
      fullName: profile.role === 'employer' ? profile.fullName : fullName,
      headline: profile.role === 'employer' ? profile.headline : headline,
      location,
      skills:
        profile.role === 'employer'
          ? profile.skills
          : skills
              .split(',')
              .map((skill) => skill.trim())
              .filter(Boolean),
      resumeUrl: profile.role === 'employer' ? profile.resumeUrl ?? '' : resumeUrl,
      profileImageUrl,
      companyName: profile.role === 'employer' ? companyName : undefined,
    });
  }

  return (
    <View style={styles.editor}>
      <View style={styles.avatarEditorRow}>
        <ProfileAvatar fullName={profile.role === 'employer' ? companyName || fullName : fullName} imageUrl={profileImageUrl} />
        <Pressable onPress={pickProfileImage} style={({ pressed }) => [styles.iconUploadButton, pressed && styles.pressed]}>
          <ThemedText style={styles.iconUploadText}>
            {profile.role === 'employer' ? 'Change company icon' : 'Change profile icon'}
          </ThemedText>
        </Pressable>
      </View>
      {profile.role === 'employer' ? (
        <>
          <Field label="Company name" value={companyName} onChangeText={setCompanyName} />
          <Field label="Location" value={location} onChangeText={setLocation} />
        </>
      ) : (
        <>
          <Field label="Full name" value={fullName} onChangeText={setFullName} />
          <Field label="Headline" value={headline} onChangeText={setHeadline} />
          <Field label="Location" value={location} onChangeText={setLocation} />
          <Field label="Skills" value={skills} onChangeText={setSkills} />
          <View style={styles.field}>
            <ThemedText type="smallBold">Resume PDF</ThemedText>
            <Pressable onPress={pickResume} style={({ pressed }) => [styles.uploadButton, pressed && styles.pressed]}>
              <ThemedText style={styles.uploadButtonText}>
                {resumeUrl ? 'Replace resume PDF' : 'Upload resume PDF'}
              </ThemedText>
            </Pressable>
            {resumeUrl ? (
              <ThemedText type="small" themeColor="textSecondary">
                Uploaded: {resumeUrl.split('/').pop()}
              </ThemedText>
            ) : (
              <ThemedText type="small" themeColor="textSecondary">
                No resume selected
              </ThemedText>
            )}
          </View>
        </>
      )}
      {uploadMessage && (
        <ThemedText type="small" style={styles.uploadMessage}>
          {uploadMessage}
        </ThemedText>
      )}
      <Pressable
        disabled={authLoading}
        onPress={handleSave}
        style={({ pressed }) => [styles.saveButton, authLoading && styles.disabledButton, pressed && styles.pressed]}>
        <ThemedText style={styles.saveButtonText}>{authLoading ? 'Saving...' : 'Save profile'}</ThemedText>
      </Pressable>
    </View>
  );
}

function ProfileAvatar({
  fullName,
  imageUrl,
  size = 72,
}: {
  fullName: string;
  imageUrl?: string;
  size?: number;
}) {
  return (
    <View style={[styles.initialsAvatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={[styles.avatarImage, { borderRadius: size / 2 }]} contentFit="cover" />
      ) : (
        <ThemedText style={styles.initialsText}>{getInitials(fullName)}</ThemedText>
      )}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput value={value} onChangeText={onChangeText} style={styles.input} />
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
  panel: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  profileHeader: {
    borderRadius: 8,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  initialsAvatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EEE6FF',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initialsText: {
    color: '#6D44E5',
    fontSize: 24,
    fontWeight: 900,
  },
  profileHeaderText: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: 900,
  },
  roleText: {
    color: '#6D44E5',
    textTransform: 'capitalize',
  },
  signOutButton: {
    minHeight: 42,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: '#EEE6FF',
  },
  signOutText: {
    color: '#6D44E5',
    fontWeight: 800,
  },
  editor: {
    gap: Spacing.three,
  },
  avatarEditorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconUploadButton: {
    minHeight: 42,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: '#6D44E5',
    backgroundColor: '#FFFFFF',
  },
  iconUploadText: {
    color: '#6D44E5',
    fontWeight: 900,
  },
  avatarEditorText: {
    flex: 1,
    gap: Spacing.one,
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
  saveButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#6D44E5',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 800,
  },
  uploadButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6D44E5',
    backgroundColor: '#EEE6FF',
  },
  uploadButtonText: {
    color: '#6D44E5',
    fontWeight: 900,
  },
  uploadMessage: {
    color: '#6D44E5',
  },
  disabledButton: {
    opacity: 0.55,
  },
  authMessage: {
    color: '#D22D3D',
  },
  pressed: {
    opacity: 0.75,
  },
});
