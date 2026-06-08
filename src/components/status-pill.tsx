import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ApplicationStatus } from '@/data/portal-data';

const statusColors: Record<ApplicationStatus, { backgroundColor: string; color: string }> = {
  submitted: { backgroundColor: '#E8F2FF', color: '#1757A6' },
  reviewing: { backgroundColor: '#FFF4DA', color: '#8A5A00' },
  interview: { backgroundColor: '#EAF8ED', color: '#1F7A3A' },
  offer: { backgroundColor: '#F0EAFE', color: '#5B35A6' },
  declined: { backgroundColor: '#FFECEE', color: '#B4232F' },
};

export function StatusPill({ status }: { status: ApplicationStatus }) {
  const colors = statusColors[status];

  return (
    <View style={[styles.pill, { backgroundColor: colors.backgroundColor }]}>
      <ThemedText style={[styles.text, { color: colors.color }]}>{status}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: 700,
    textTransform: 'capitalize',
  },
});
