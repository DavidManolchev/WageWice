import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage } from '../../api/client';
import { deleteTransaction, fetchTransaction } from '../../api/transactionsApi';
import Button from '../../components/Button';
import Card from '../../components/Card';
import InfoRow from '../../components/InfoRow';
import { ErrorView, LoadingView } from '../../components/StateViews';
import { getCategory, INCOME_EMOJI } from '../../constants/categories';
import { useMoney } from '../../hooks/useMoney';
import type { AppScreenProps } from '../../navigation/types';
import { formatCoords, openInMaps } from '../../services/location';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';
import type { Transaction } from '../../types/models';
import { formatDate, formatNumber } from '../../utils/format';
import { HOURS_PER_LEAVE_DAY } from '../../utils/income';

const days = (n = 0) => `${n} ${n === 1 ? 'day' : 'days'}`;

export default function TransactionDetailsScreen({ navigation, route }: AppScreenProps<'TransactionDetails'>) {
  const { id } = route.params;
  const money = useMoney();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchTransaction(id);
      setTransaction(data);
      navigation.setOptions({ title: data.type === 'income' ? 'Income' : 'Expense' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id, navigation]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const confirmDelete = () => {
    Alert.alert('Delete entry?', `"${transaction?.title}" will be removed permanently.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteTransaction(id);
            navigation.goBack();
          } catch (err) {
            setDeleting(false);
            Alert.alert('Could not delete', getErrorMessage(err));
          }
        },
      },
    ]);
  };

  if (error && !transaction) return <ErrorView message={error} onRetry={load} />;
  if (!transaction) return <LoadingView />;

  const isIncome = transaction.type === 'income';
  const category = getCategory(transaction.category);
  const hasLocation =
    typeof transaction.latitude === 'number' && typeof transaction.longitude === 'number';
  const effectiveRate =
    isIncome && transaction.hoursWorked ? transaction.amount / transaction.hoursWorked : null;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View
            style={[
              styles.heroIcon,
              { backgroundColor: isIncome ? colors.incomeBg : `${category.color}22` },
            ]}
          >
            <Text style={styles.heroEmoji}>{isIncome ? INCOME_EMOJI : category.emoji}</Text>
          </View>
          <Text style={styles.heroTitle}>{transaction.title}</Text>
          <Text style={[styles.heroAmount, { color: isIncome ? colors.income : colors.expense }]}>
            {isIncome ? '+' : '-'}
            {money(transaction.amount)}
          </Text>
          <Text style={styles.heroDate}>{formatDate(transaction.date)}</Text>
        </View>

        {isIncome ? (
          <Card title="Work summary">
            <InfoRow label="Hours worked" value={`${formatNumber(transaction.hoursWorked ?? 0)} h`} />
            <InfoRow label="Days worked" value={days(transaction.daysWorked)} />
            <InfoRow label="Paid time off" value={days(transaction.paidLeaveDays)} />
            <InfoRow label="Unpaid time off" value={days(transaction.unpaidLeaveDays)} />
            {transaction.calculated && transaction.hourlyRate ? (
              <InfoRow label="Hourly rate" value={money(transaction.hourlyRate)} />
            ) : null}
            {effectiveRate ? (
              <InfoRow label="Effective pay per hour" value={money(effectiveRate)} highlight />
            ) : null}
            <Text style={styles.footnote}>
              {transaction.calculated
                ? `Calculated as rate × (hours worked + paid leave × ${HOURS_PER_LEAVE_DAY} h).`
                : 'Amount entered manually.'}
            </Text>
          </Card>
        ) : (
          <Card title="Expense">
            <InfoRow label="Category" value={`${category.emoji} ${category.label}`} />
            <InfoRow label="Place" value={transaction.placeName || '—'} />
            <InfoRow label="Monthly recurring" value={transaction.recurring ? 'Yes' : 'No'} />
            {hasLocation ? (
              <>
                <InfoRow
                  label="Location"
                  value={formatCoords(transaction.latitude as number, transaction.longitude as number)}
                />
                <Button
                  title="🗺️ Open in Maps"
                  variant="secondary"
                  compact
                  onPress={() =>
                    openInMaps(
                      transaction.latitude as number,
                      transaction.longitude as number,
                      transaction.placeName || transaction.title,
                    )
                  }
                />
              </>
            ) : null}
          </Card>
        )}

        {transaction.note ? (
          <Card title="Note">
            <Text style={styles.note}>{transaction.note}</Text>
          </Card>
        ) : null}

        <View style={styles.actions}>
          <Button
            title="Edit"
            variant="outline"
            style={styles.action}
            onPress={() => navigation.navigate('TransactionForm', { mode: 'edit', id })}
          />
          <Button
            title="Delete"
            variant="danger"
            style={styles.action}
            loading={deleting}
            onPress={confirmDelete}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
    ...shadow.card,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  heroEmoji: { fontSize: 32 },
  heroTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, textAlign: 'center' },
  heroAmount: { fontSize: fontSize.xxl, fontWeight: '800' },
  heroDate: { fontSize: fontSize.sm, color: colors.textMuted },
  footnote: { fontSize: fontSize.xs, color: colors.textMuted },
  note: { fontSize: fontSize.md, color: colors.text, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
