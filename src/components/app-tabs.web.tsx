import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, View, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';

export default function AppTabs() {
  const { profile } = usePortal();
  const isEmployer = profile?.role === 'employer';

  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          {!isEmployer && (
            <TabTrigger name="home" href="/" asChild>
              <TabButton icon="H">Home</TabButton>
            </TabTrigger>
          )}
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton icon="J">Jobs</TabButton>
          </TabTrigger>
          <TabTrigger name="applications" href="/applications" asChild>
            <TabButton icon="A">{isEmployer ? 'Applications' : 'My Applications'}</TabButton>
          </TabTrigger>
          {!isEmployer && (
            <TabTrigger name="saved" href="/saved" asChild>
              <TabButton icon="S">Saved</TabButton>
            </TabTrigger>
          )}
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon="P">Profile</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({
  children,
  isFocused,
  icon,
  ...props
}: TabTriggerSlotProps & { icon: string }) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={styles.tabButtonView}>
        <ThemedText style={[styles.iconText, isFocused && styles.iconTextActive]}>{icon}</ThemedText>
        <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <ThemedView type="backgroundElement" style={styles.innerContainer}>
        <ThemedText type="smallBold" style={styles.brandText}>
          HireTrack
        </ThemedText>

        {props.children}
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    bottom: 0,
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  brandText: {
    marginRight: 'auto',
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: 8,
    gap: 2,
  },
  iconText: {
    color: '#7B8298',
    fontWeight: 900,
    fontSize: 16,
  },
  iconTextActive: {
    color: '#6D44E5',
  },
});
