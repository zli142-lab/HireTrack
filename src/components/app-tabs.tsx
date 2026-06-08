import { NativeTabs } from 'expo-router/unstable-native-tabs';
import type { AndroidSymbol } from 'expo-symbols';
import { useColorScheme } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

import { Colors } from '@/constants/theme';
import { usePortal } from '@/context/portal-context';

type TabIcon = {
  sf: SFSymbol | { default?: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol | { default?: AndroidSymbol; selected: AndroidSymbol };
};

const tabIcons = {
  home: {
    sf: { default: 'house', selected: 'house.fill' },
    md: { default: 'home', selected: 'home_filled' },
  },
  jobs: {
    sf: { default: 'briefcase', selected: 'briefcase.fill' },
    md: { default: 'work_outline', selected: 'work' },
  },
  applications: {
    sf: { default: 'doc.text', selected: 'doc.text.fill' },
    md: { default: 'assignment', selected: 'assignment_turned_in' },
  },
  saved: {
    sf: { default: 'bookmark', selected: 'bookmark.fill' },
    md: { default: 'bookmark_border', selected: 'bookmark' },
  },
  profile: {
    sf: { default: 'person.crop.circle', selected: 'person.crop.circle.fill' },
    md: { default: 'person_outline', selected: 'person' },
  },
} satisfies Record<string, TabIcon>;

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const { profile } = usePortal();
  const isEmployer = profile?.role === 'employer';

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      iconColor={{ default: colors.textSecondary, selected: colors.text }}
      labelStyle={{ selected: { color: colors.text } }}>
      {!isEmployer && (
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon {...tabIcons.home} />
        </NativeTabs.Trigger>
      )}

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Jobs</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon {...tabIcons.jobs} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="applications">
        <NativeTabs.Trigger.Label>Applications</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon {...tabIcons.applications} />
      </NativeTabs.Trigger>

      {!isEmployer && (
        <NativeTabs.Trigger name="saved">
          <NativeTabs.Trigger.Label>Saved</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon {...tabIcons.saved} />
        </NativeTabs.Trigger>
      )}

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon {...tabIcons.profile} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
