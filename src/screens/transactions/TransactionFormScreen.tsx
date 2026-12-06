import { useHeaderHeight } from '@react-navigation/elements';
import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { getErrorMessage } from '../../api/client';
import { createTransaction, fetchTransaction, updateTransaction } from '../../api/transactionsApi';
import Button from '../../components/Button';
import Card from '../../components/Card';
import CategoryPicker from '../../components/CategoryPicker';
import DateField from '../../components/DateField';
import FormScreen from '../../components/FormScreen';
import LocationField from '../../components/LocationField';
import SegmentedControl from '../../components/SegmentedControl';
import { ErrorView, LoadingView } from '../../components/StateViews';
import Stepper from '../../components/Stepper';
import SwitchRow from '../../components/SwitchRow';
import TextField from '../../components/TextField';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { useMoney } from '../../hooks/useMoney';
import type { AppScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../theme';
import type {
  ExpenseCategory,
  Transaction,
  TransactionInput,
  TransactionType,
} from '../../types/models';
import { formatNumber, fromDateKey, toDateKey } from '../../utils/format';
import { calculateIncome, HOURS_PER_LEAVE_DAY, paidHours } from '../../utils/income';
import {
  maxDecimals,
  maxLength,
  minLength,
  numberInRange,
  parseNumber,
  positiveNumber,
  required,
  when,
  type Rule,
  type Schema,
} from '../../utils/validation';

type FormValues = {
  type: TransactionType;
  title: string;
  amount: string;
  date: Date;
  note: string;
  calculate: boolean;
  hourlyRate: string;
  hoursWorked: string;
  daysWorked: number;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  category: ExpenseCategory | null;
  recurring: boolean;
  placeName: string;
  latitude: number | null;
  longitude: number | null;
};

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'income', label: '💼 Income' },
  { value: 'expense', label: '🧾 Expense' },
];

const isIncome = (v: FormValues) => v.type === 'income';
const isExpense = (v: FormValues) => v.type === 'expense';
const needsAmount = (v: FormValues) => v.type === 'expense' || !v.calculate;
const needsRate = (v: FormValues) => v.type === 'income' && v.calculate;

const previewPay = (v: FormValues) =>
  calculateIncome({
    hourlyRate: parseNumber(v.hourlyRate),
    hoursWorked: parseNumber(v.hoursWorked),
    paidLeaveDays: v.paidLeaveDays,
  });

const totalDaysRule: Rule<FormValues> = (_value, v) =>
  v.daysWorked + v.paidLeaveDays + v.unpaidLeaveDays > 31
    ? "Worked and leave days together can't exceed 31."
    : undefined;

const hoursPerDayRule: Rule<FormValues> = (value, v) =>
  v.daysWorked > 0 && parseNumber(value) > v.daysWorked * 24
    ? "That's more than 24 hours per worked day."
    : undefined;

const payNotZeroRule: Rule<FormValues> = (_value, v) =>
  previewPay(v) > 0 ? undefined : 'Add hours worked or paid leave to calculate the pay.';

const schema: Schema<FormValues> = {
  title: [required('Give this entry a title.'), minLength(3), maxLength(40)],
  amount: [
    when(
      needsAmount,
      required('Amount is required.'),
      positiveNumber(),
      maxDecimals(2),
      numberInRange(0.01, 1_000_000, 'That amount looks too large.'),
    ),
  ],
  hourlyRate: [
    when(
      needsRate,
      required('Hourly rate is required.'),
      positiveNumber(),
      maxDecimals(2),
      numberInRange(0.01, 1000, 'Enter a rate up to 1000.'),
    ),
  ],
  hoursWorked: [
    when(
      isIncome,
      required('Enter the hours you worked (0 if none).'),
      numberInRange(0, 744, 'Hours must be between 0 and 744.'),
      maxDecimals(1, 'Use at most one decimal.'),
      hoursPerDayRule,
    ),
    when(needsRate, payNotZeroRule),
  ],
  daysWorked: [when(isIncome, totalDaysRule)],
  category: [when(isExpense, required('Pick a category.'))],
  placeName: [maxLength(60)],
  note: [maxLength(200)],
};

function emptyValues(type: TransactionType): FormValues {
  return {
    type,
    title: '',
    amount: '',
    date: new Date(),
    note: '',
    calculate: true,
    hourlyRate: '',
    hoursWorked: '',
    daysWorked: 0,
    paidLeaveDays: 0,
    unpaidLeaveDays: 0,
    category: null,
    recurring: false,
    placeName: '',
    latitude: null,
    longitude: null,
  };
}

function valuesFromTransaction(t: Transaction): FormValues {
  const calculate = t.type === 'income' ? (t.calculated ?? !!t.hourlyRate) : true;
  return {
    ...emptyValues(t.type),
    title: t.title,
    amount: t.type === 'income' && calculate ? '' : String(t.amount),
    date: fromDateKey(t.date),
    note: t.note ?? '',
    calculate,
    hourlyRate: t.hourlyRate ? String(t.hourlyRate) : '',
    hoursWorked: t.hoursWorked !== undefined ? String(t.hoursWorked) : '',
    daysWorked: t.daysWorked ?? 0,
    paidLeaveDays: t.paidLeaveDays ?? 0,
    unpaidLeaveDays: t.unpaidLeaveDays ?? 0,
    category: t.category ?? null,
    recurring: !!t.recurring,
    placeName: t.placeName ?? '',
    latitude: t.latitude ?? null,
    longitude: t.longitude ?? null,
  };
}

function buildInput(v: FormValues, userId: string): TransactionInput {
  const base = {
    userId,
    type: v.type,
    title: v.title.trim(),
    date: toDateKey(v.date),
    note: v.note.trim(),
  };

  if (v.type === 'income') {
    const hourlyRate = parseNumber(v.hourlyRate);
    const hoursWorked = parseNumber(v.hoursWorked);
    return {
      ...base,
      amount: v.calculate ? previewPay(v) : parseNumber(v.amount),
      calculated: v.calculate,
      hourlyRate: v.calculate ? hourlyRate : null,
      hoursWorked,
      daysWorked: v.daysWorked,
      paidLeaveDays: v.paidLeaveDays,
      unpaidLeaveDays: v.unpaidLeaveDays,
    };
  }

  return {
    ...base,
    amount: parseNumber(v.amount),
    category: v.category ?? 'other',
    recurring: v.recurring,
    placeName: v.placeName.trim(),
    latitude: v.latitude,
    longitude: v.longitude,
  };
}

export default function TransactionFormScreen({ navigation, route }: AppScreenProps<'TransactionForm'>) {
  const params = route.params;
  const editId = params.mode === 'edit' ? params.id : null;
  const initialType = params.mode === 'create' ? params.type : 'expense';

  const { user } = useAuth();
  const money = useMoney();
  const headerHeight = useHeaderHeight();
  const form = useForm<FormValues>(emptyValues(initialType), schema);
  const [saving, setSaving] = useState(false);
  const [loadState, setLoadState] = useState<'ready' | 'loading' | 'error'>(
    editId ? 'loading' : 'ready',
  );
  const [loadError, setLoadError] = useState('');

  const { values, setValue, touch, errorFor, reset } = form;
  const income = values.type === 'income';

  const loadEntry = useCallback(async () => {
    if (!editId) return;
    setLoadState('loading');
    try {
      const existing = await fetchTransaction(editId);
      reset(valuesFromTransaction(existing));
      setLoadState('ready');
    } catch (error) {
      setLoadError(getErrorMessage(error));
      setLoadState('error');
    }
  }, [editId, reset]);

  useEffect(() => {
    loadEntry();
  }, [loadEntry]);

  const changeType = (type: TransactionType) => {
    setValue('type', type);
    navigation.setOptions({ title: type === 'income' ? 'New income' : 'New expense' });
  };

  const changeDays = (field: 'daysWorked' | 'paidLeaveDays' | 'unpaidLeaveDays', value: number) => {
    setValue(field, value);
    touch('daysWorked');
  };

  const handleSubmit = async () => {
    if (!form.validate() || !user) return;

    setSaving(true);
    try {
      const input = buildInput(values, user.id);
      if (editId) {
        await updateTransaction(editId, input);
      } else {
        await createTransaction(input);
      }
      navigation.goBack();
    } catch (error) {
      setSaving(false);
      Alert.alert('Could not save', getErrorMessage(error));
    }
  };

  if (loadState === 'loading') return <LoadingView message="Loading entry…" />;
  if (loadState === 'error') return <ErrorView message={loadError} onRetry={loadEntry} />;

  return (
    <FormScreen keyboardVerticalOffset={headerHeight}>
      {editId ? null : (
        <SegmentedControl options={TYPE_OPTIONS} value={values.type} onChange={changeType} />
      )}

      <Card title="General">
        <TextField
          label="Title"
          placeholder={income ? 'e.g. November salary' : 'e.g. Weekly groceries'}
          value={values.title}
          onChangeText={(text: string) => setValue('title', text)}
          onBlur={() => touch('title')}
          error={errorFor('title')}
        />
        <DateField
          label={income ? 'Pay date' : 'Date'}
          value={values.date}
          onChange={(date) => setValue('date', date)}
        />
      </Card>

      {income ? (
        <Card title="Work & pay">
          <SwitchRow
            label="Calculate from hourly rate"
            description={`Pay = rate × (hours worked + paid leave × ${HOURS_PER_LEAVE_DAY} h)`}
            value={values.calculate}
            onValueChange={(on) => setValue('calculate', on)}
          />

          {values.calculate ? (
            <TextField
              label="Hourly rate"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={values.hourlyRate}
              onChangeText={(text: string) => setValue('hourlyRate', text)}
              onBlur={() => touch('hourlyRate')}
              error={errorFor('hourlyRate')}
            />
          ) : (
            <TextField
              label="Amount received"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={values.amount}
              onChangeText={(text: string) => setValue('amount', text)}
              onBlur={() => touch('amount')}
              error={errorFor('amount')}
            />
          )}

          <TextField
            label="Hours worked"
            placeholder="e.g. 168"
            keyboardType="decimal-pad"
            value={values.hoursWorked}
            onChangeText={(text: string) => setValue('hoursWorked', text)}
            onBlur={() => touch('hoursWorked')}
            error={errorFor('hoursWorked')}
          />

          <Stepper
            label="Days worked"
            value={values.daysWorked}
            onChange={(n) => changeDays('daysWorked', n)}
          />
          <Stepper
            label="Paid time off (days)"
            value={values.paidLeaveDays}
            onChange={(n) => changeDays('paidLeaveDays', n)}
          />
          <Stepper
            label="Unpaid time off (days)"
            value={values.unpaidLeaveDays}
            onChange={(n) => changeDays('unpaidLeaveDays', n)}
            error={errorFor('daysWorked')}
          />

          {values.calculate ? (
            <View style={styles.preview}>
              <Text style={styles.previewLabel}>
                {formatNumber(
                  paidHours({
                    hoursWorked: parseNumber(values.hoursWorked) || 0,
                    paidLeaveDays: values.paidLeaveDays,
                  }),
                )}{' '}
                paid hours × {money(parseNumber(values.hourlyRate) || 0)}
              </Text>
              <Text style={styles.previewValue}>{money(previewPay(values))}</Text>
            </View>
          ) : null}
        </Card>
      ) : (
        <Card title="Expense">
          <TextField
            label="Amount"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={values.amount}
            onChangeText={(text: string) => setValue('amount', text)}
            onBlur={() => touch('amount')}
            error={errorFor('amount')}
          />
          <CategoryPicker
            value={values.category}
            onChange={(category) => {
              setValue('category', category);
              touch('category');
            }}
            error={errorFor('category')}
          />
          <LocationField
            placeName={values.placeName}
            latitude={values.latitude}
            longitude={values.longitude}
            onChangePlaceName={(text) => setValue('placeName', text)}
            onBlur={() => touch('placeName')}
            onLocationChange={(place) => {
              setValue('latitude', place?.latitude ?? null);
              setValue('longitude', place?.longitude ?? null);
              if (place) setValue('placeName', place.name.slice(0, 60));
            }}
            error={errorFor('placeName')}
          />
          <SwitchRow
            label="Monthly recurring"
            description="Rent, subscriptions and other fixed bills"
            value={values.recurring}
            onValueChange={(on) => setValue('recurring', on)}
          />
        </Card>
      )}

      <Card title="Notes">
        <TextField
          label="Note (optional)"
          placeholder="Anything worth remembering"
          multiline
          style={styles.note}
          value={values.note}
          onChangeText={(text: string) => setValue('note', text)}
          onBlur={() => touch('note')}
          error={errorFor('note')}
        />
      </Card>

      <Button
        title={editId ? 'Save changes' : income ? 'Save income' : 'Save expense'}
        onPress={handleSubmit}
        loading={saving}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  preview: {
    backgroundColor: colors.incomeBg,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  previewLabel: { fontSize: fontSize.sm, color: colors.income },
  previewValue: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.income },
  note: { minHeight: 80, textAlignVertical: 'top' },
});
