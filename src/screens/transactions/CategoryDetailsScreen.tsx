import { useLayoutEffect, useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { EmptyView, ErrorBanner, ErrorView, LoadingView } from '../../components/StateViews';
import TransactionItem from '../../components/TransactionItem';
import { getCategory } from '../../constants/categories';
import { useMoney } from '../../hooks/useMoney';
import { useTransactions } from '../../hooks/useTransactions';
import type { AppScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';
import type { Transaction } from '../../types/models';
import { formatMonth } from '../../utils/format';
import { inMonth } from '../../utils/stats';

export default function CategoryDetailsScreen({ navigation, route }: AppScreenProps<'CategoryDetails'>) {
  const { category, month } = route.params;
  const meta = getCategory(category);
  const money = useMoney();
  const { transactions, status, error, refreshing, refresh, retry } = useTransactions();

  useLayoutEffect(() => {
    navigation.setOptions({ title: `${meta.emoji} ${meta.label}` });
  }, [navigation, meta]);

  const items = useMemo(
    () =>
      inMonth(transactions, month).filter(
        (t) => t.type === 'expense' && (t.category ?? 'other') === category,
      ),
    [transactions, month, category],
  );
  const total = items.reduce((sum, t) => sum + t.amount, 0);

  if (status === 'loading') return <LoadingView />;
  if (status === 'error') return <ErrorView message={error ?? ''} onRetry={retry} />;

  return (
    <FlatList
      style={styles.screen}
      data={items}
      keyExtractor={(item: Transaction) => item.id}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.headerWrap}>
          {error ? <ErrorBanner message={error} /> : null}
          <View style={[styles.summary, { borderLeftColor: meta.color }]}>
            <Text style={styles.summaryLabel}>{formatMonth(month)}</Text>
            <Text style={styles.summaryValue}>{money(total)}</Text>
            <Text style={styles.summaryMeta}>
              {items.length} {items.length === 1 ? 'payment' : 'payments'}
            </Text>
          </View>
        </View>
      }
      renderItem={({ item }: { item: Transaction }) => (
        <TransactionItem
          item={item}
          onPress={(t) => navigation.navigate('TransactionDetails', { id: t.id })}
        />
      )}
      ListEmptyComponent={
        <EmptyView
          emoji={meta.emoji}
          title="No payments here"
          message={`Nothing in ${meta.label.toLowerCase()} for ${formatMonth(month)}.`}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, flexGrow: 1 },
  headerWrap: { marginBottom: spacing.lg },
  separator: { height: spacing.sm },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderLeftWidth: 6,
    padding: spacing.lg,
    gap: 2,
    ...shadow.card,
  },
  summaryLabel: { fontSize: fontSize.sm, color: colors.textMuted },
  summaryValue: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
  summaryMeta: { fontSize: fontSize.xs, color: colors.textMuted },
});
