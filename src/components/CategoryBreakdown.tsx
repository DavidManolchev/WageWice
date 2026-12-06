import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCategory } from '../constants/categories';
import { useMoney } from '../hooks/useMoney';
import { colors, fontSize, radius, spacing } from '../theme';
import type { ExpenseCategory } from '../types/models';
import type { CategoryTotal } from '../utils/stats';

interface CategoryBreakdownProps {
  totals: CategoryTotal[];
  onSelect: (category: ExpenseCategory) => void;
}

export default function CategoryBreakdown({ totals, onSelect }: CategoryBreakdownProps) {
  const money = useMoney();

  return (
    <View style={styles.list}>
      {totals.map((item) => {
        const meta = getCategory(item.category);
        const percent = Math.round(item.share * 100);
        return (
          <Pressable
            key={item.category}
            onPress={() => onSelect(item.category)}
            style={({ pressed }: { pressed: boolean }) => [styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${meta.label}: ${money(item.total)}, ${percent} percent`}
          >
            <View style={styles.header}>
              <Text style={styles.name}>
                {meta.emoji} {meta.label}
              </Text>
              <Text style={styles.amount}>{money(item.total)}</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  { width: `${Math.max(percent, 2)}%`, backgroundColor: meta.color },
                ]}
              />
            </View>
            <Text style={styles.meta}>
              {percent}% · {item.count} {item.count === 1 ? 'payment' : 'payments'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: { gap: 6 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  amount: { fontSize: fontSize.sm, fontWeight: '700', color: colors.text },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  bar: { height: '100%', borderRadius: radius.pill },
  meta: { fontSize: fontSize.xs, color: colors.textMuted },
});
