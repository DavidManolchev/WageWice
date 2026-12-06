import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import Button from '../../components/Button';
import Card from '../../components/Card';
import CategoryBreakdown from '../../components/CategoryBreakdown';
import MonthSwitcher from '../../components/MonthSwitcher';
import StatTile from '../../components/StatTile';
import { ErrorBanner, ErrorView, LoadingView } from '../../components/StateViews';
import TransactionItem from '../../components/TransactionItem';
import { useAuth } from '../../context/AuthContext';
import { useMoney } from '../../hooks/useMoney';
import { useTransactions } from '../../hooks/useTransactions';
import type { TabScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';
import type { TransactionType } from '../../types/models';
import { formatNumber, toMonthKey } from '../../utils/format';
import { monthStats } from '../../utils/stats';

export default function DashboardScreen({ navigation }: TabScreenProps<'Dashboard'>) {
  const { user } = useAuth();
  const money = useMoney();
  const { transactions, status, error, refreshing, refresh, retry } = useTransactions();
  const [month, setMonth] = useState(() => toMonthKey(new Date()));

  const stats = useMemo(() => monthStats(transactions, month), [transactions, month]);
  const firstName = user?.name.split(' ')[0] ?? '';

  const addEntry = (type: TransactionType) =>
    navigation.navigate('TransactionForm', { mode: 'create', type });

  if (status === 'loading') return <LoadingView message="Crunching your numbers…" />;
  if (status === 'error') return <ErrorView message={error ?? ''} onRetry={retry} />;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      {error ? <ErrorBanner message={error} /> : null}

      <Text style={styles.greeting}>Hi, {firstName} 👋</Text>
      <MonthSwitcher month={month} onChange={setMonth} />

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Balance this month</Text>
        <Text style={styles.balanceValue}>{money(stats.balance)}</Text>
        <View style={styles.balanceRow}>
          <View style={styles.balanceCol}>
            <Text style={styles.balanceSmallLabel}>Income</Text>
            <Text style={styles.balanceSmallValue}>+{money(stats.income)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.balanceCol}>
            <Text style={styles.balanceSmallLabel}>Expenses</Text>
            <Text style={styles.balanceSmallValue}>-{money(stats.expenses)}</Text>
          </View>
        </View>
      </View>

      {stats.entries.length === 0 ? (
        <Card>
          <Text style={styles.emptyTitle}>Nothing logged for this month</Text>
          <Text style={styles.emptyText}>
            Add your pay with the hours you worked, or log an expense to see your overview.
          </Text>
          <View style={styles.actions}>
            <Button title="+ Income" variant="secondary" style={styles.action} onPress={() => addEntry('income')} />
            <Button title="+ Expense" style={styles.action} onPress={() => addEntry('expense')} />
          </View>
        </Card>
      ) : (
        <>
          <Card title="Work this month">
            <View style={styles.tiles}>
              <StatTile emoji="⏱️" label="Hours worked" value={formatNumber(stats.hoursWorked)} />
              <StatTile emoji="📅" label="Days worked" value={String(stats.daysWorked)} />
              <StatTile emoji="🌴" label="Paid time off" value={`${stats.paidLeaveDays} d`} />
              <StatTile emoji="🚫" label="Unpaid time off" value={`${stats.unpaidLeaveDays} d`} />
            </View>
            {stats.averageHourly !== null ? (
              <View style={styles.hourly}>
                <Text style={styles.hourlyLabel}>Average pay per hour</Text>
                <Text style={styles.hourlyValue}>{money(stats.averageHourly)}</Text>
              </View>
            ) : null}
          </Card>

          <Card title="Spending by category">
            {stats.byCategory.length ? (
              <CategoryBreakdown
                totals={stats.byCategory}
                onSelect={(category) => navigation.navigate('CategoryDetails', { category, month })}
              />
            ) : (
              <Text style={styles.emptyText}>No expenses this month. 🎉</Text>
            )}
          </Card>

          <Card title="Latest entries">
            <View style={styles.recent}>
              {stats.entries.slice(0, 3).map((item) => (
                <TransactionItem
                  key={item.id}
                  item={item}
                  onPress={(t) => navigation.navigate('TransactionDetails', { id: t.id })}
                />
              ))}
            </View>
            <Button
              title="See all transactions"
              variant="ghost"
              compact
              onPress={() => navigation.navigate('Transactions')}
            />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  greeting: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.xs,
    ...shadow.card,
  },
  balanceLabel: { color: colors.primaryLight, fontSize: fontSize.sm, fontWeight: '600' },
  balanceValue: { color: colors.white, fontSize: fontSize.display, fontWeight: '800' },
  balanceRow: { flexDirection: 'row', marginTop: spacing.md },
  balanceCol: { flex: 1 },
  divider: { width: 1, backgroundColor: colors.primaryMuted, opacity: 0.4, marginHorizontal: spacing.md },
  balanceSmallLabel: { color: colors.primaryLight, fontSize: fontSize.xs },
  balanceSmallValue: { color: colors.white, fontSize: fontSize.lg, fontWeight: '700' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hourly: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.incomeBg,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  hourlyLabel: { color: colors.income, fontWeight: '600' },
  hourlyValue: { color: colors.income, fontWeight: '800', fontSize: fontSize.lg },
  recent: { gap: spacing.sm },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: fontSize.sm, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
