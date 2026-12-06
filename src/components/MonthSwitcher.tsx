import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '../theme';
import { formatMonth, shiftMonth, toMonthKey } from '../utils/format';

interface MonthSwitcherProps {
  month: string;
  onChange: (month: string) => void;
}

export default function MonthSwitcher({ month, onChange }: MonthSwitcherProps) {
  const isCurrentMonth = month >= toMonthKey(new Date());

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Previous month"
        onPress={() => onChange(shiftMonth(month, -1))}
        style={styles.arrow}
        hitSlop={8}
      >
        <Text style={styles.arrowText}>‹</Text>
      </Pressable>

      <Text style={styles.label}>{formatMonth(month)}</Text>

      <Pressable
        accessibilityLabel="Next month"
        disabled={isCurrentMonth}
        onPress={() => onChange(shiftMonth(month, 1))}
        style={[styles.arrow, isCurrentMonth && styles.disabled]}
        hitSlop={8}
      >
        <Text style={styles.arrowText}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
  },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 28, color: colors.primary, fontWeight: '600', marginTop: -2 },
  disabled: { opacity: 0.25 },
  label: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
});
