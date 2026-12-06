import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '../theme';

interface InfoRowProps {
  label: string;
  value: string;
  highlight?: boolean;
}

export default function InfoRow({ label, value, highlight }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, highlight && styles.highlight]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  label: { fontSize: fontSize.sm, color: colors.textMuted },
  value: { flexShrink: 1, fontSize: fontSize.sm, fontWeight: '600', color: colors.text, textAlign: 'right' },
  highlight: { color: colors.primary },
});
