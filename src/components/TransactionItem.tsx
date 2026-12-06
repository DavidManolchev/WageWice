import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCategory, INCOME_EMOJI } from '../constants/categories';
import { useMoney } from '../hooks/useMoney';
import { colors, fontSize, radius, shadow, spacing } from '../theme';
import type { Transaction } from '../types/models';
import { formatDate, formatNumber } from '../utils/format';

interface TransactionItemProps {
  item: Transaction;
  onPress: (item: Transaction) => void;
}

function subtitleFor(item: Transaction) {
  if (item.type === 'income') {
    return item.hoursWorked ? `${formatNumber(item.hoursWorked)} h worked` : 'Income';
  }
  return item.placeName || getCategory(item.category).label;
}

function TransactionItem({ item, onPress }: TransactionItemProps) {
  const money = useMoney();
  const isIncome = item.type === 'income';
  const category = getCategory(item.category);

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }: { pressed: boolean }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${money(item.amount)}`}
    >
      <View
        style={[
          styles.icon,
          { backgroundColor: isIncome ? colors.incomeBg : `${category.color}22` },
        ]}
      >
        <Text style={styles.emoji}>{isIncome ? INCOME_EMOJI : category.emoji}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {formatDate(item.date)} · {subtitleFor(item)}
        </Text>
      </View>

      <Text style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}>
        {isIncome ? '+' : '-'}
        {money(item.amount)}
      </Text>
    </Pressable>
  );
}

export default memo(TransactionItem);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    ...shadow.card,
  },
  pressed: { opacity: 0.8 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  body: { flex: 1 },
  title: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  subtitle: { marginTop: 2, fontSize: fontSize.xs, color: colors.textMuted },
  amount: { fontSize: fontSize.md, fontWeight: '700' },
});
