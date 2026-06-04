import { View, Text, StyleSheet } from 'react-native';

type Status = 'draft' | 'sent' | 'accepted' | 'rejected';

const statusColors: Record<Status, { bg: string; text: string }> = {
  draft: { bg: '#FEF3C7', text: '#92400E' },
  sent: { bg: '#DBEAFE', text: '#1E40AF' },
  accepted: { bg: '#DCFCE7', text: '#166534' },
  rejected: { bg: '#FEE2E2', text: '#991B1B' },
};

interface StatusPillProps {
  status: Status;
}

export function StatusPill({ status }: StatusPillProps) {
  const colors = statusColors[status] || statusColors.draft;

  return (
    <View style={[styles.pill, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
  },
});
