import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIES } from '../constants/categories';
import { colors, fontSize, radius, spacing } from '../theme';
import type { ExpenseCategory } from '../types/models';

interface CategoryPickerProps {
  value: ExpenseCategory | null;
  onChange: (category: ExpenseCategory) => void;
  error?: string;
}

export default function CategoryPicker({ value, onChange, error }: CategoryPickerProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Category</Text>
      <View style={styles.grid}>
        {CATEGORIES.map((category) => {
          const selected = category.key === value;
          return (
            <Pressable
              key={category.key}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(category.key)}
              style={[
                styles.chip,
                selected && { backgroundColor: `${category.color}1F`, borderColor: category.color },
              ]}
            >
              <Text style={styles.emoji}>{category.emoji}</Text>
              <Text style={[styles.chipText, selected && { color: category.color }]}>
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emoji: { fontSize: fontSize.md },
  chipText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  error: { fontSize: fontSize.xs, color: colors.danger },
});
