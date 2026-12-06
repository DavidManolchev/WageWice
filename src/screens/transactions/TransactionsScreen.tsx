import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import Button from '../../components/Button';
import SegmentedControl from '../../components/SegmentedControl';
import { EmptyView, ErrorBanner, ErrorView, LoadingView } from '../../components/StateViews';
import TransactionItem from '../../components/TransactionItem';
import { useTransactions } from '../../hooks/useTransactions';
import type { TabScreenProps } from '../../navigation/types';
import { colors, spacing } from '../../theme';
import type { Transaction, TransactionType } from '../../types/models';

type Filter = 'all' | TransactionType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expenses' },
];

export default function TransactionsScreen({ navigation }: TabScreenProps<'Transactions'>) {
  const { transactions, status, error, refreshing, refresh, retry } = useTransactions();
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(
    () => (filter === 'all' ? transactions : transactions.filter((t) => t.type === filter)),
    [transactions, filter],
  );

  const openDetails = useCallback(
    (item: Transaction) => navigation.navigate('TransactionDetails', { id: item.id }),
    [navigation],
  );

  const addEntry = (type: TransactionType) =>
    navigation.navigate('TransactionForm', { mode: 'create', type });

  if (status === 'loading') return <LoadingView message="Loading your transactions…" />;
  if (status === 'error') return <ErrorView message={error ?? ''} onRetry={retry} />;

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} />
      </View>

      <FlatList
        data={visible}
        keyExtractor={(item: Transaction) => item.id}
        renderItem={({ item }: { item: Transaction }) => (
          <TransactionItem item={item} onPress={openDetails} />
        )}
        contentContainerStyle={visible.length ? styles.list : styles.emptyList}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={error ? <ErrorBanner message={error} /> : undefined}
        ListEmptyComponent={
          <EmptyView
            emoji="🧾"
            title={filter === 'all' ? 'No transactions yet' : `No ${filter === 'income' ? 'income' : 'expenses'} yet`}
            message="Log your pay or your first expense with the buttons below. Pull down to refresh."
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

      <View style={styles.actions}>
        <Button title="+ Income" variant="secondary" style={styles.action} onPress={() => addEntry('income')} />
        <Button title="+ Expense" style={styles.action} onPress={() => addEntry('expense')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  list: { padding: spacing.lg, paddingBottom: spacing.xxl },
  emptyList: { flexGrow: 1 },
  separator: { height: spacing.sm },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  action: { flex: 1 },
});
