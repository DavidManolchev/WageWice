import type { ExpenseCategory, Transaction } from '../types/models';
import { toMonthKey } from './format';

export interface CategoryTotal {
  category: ExpenseCategory;
  total: number;
  count: number;
  share: number;
}

export interface MonthStats {
  income: number;
  expenses: number;
  balance: number;
  hoursWorked: number;
  daysWorked: number;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  averageHourly: number | null;
  byCategory: CategoryTotal[];
  entries: Transaction[];
}

const round = (n: number) => Math.round(n * 100) / 100;

export function inMonth(transactions: Transaction[], monthKey: string) {
  return transactions.filter((t) => toMonthKey(t.date) === monthKey);
}

export function monthStats(transactions: Transaction[], monthKey: string): MonthStats {
  const entries = inMonth(transactions, monthKey);
  const totals = new Map<ExpenseCategory, { total: number; count: number }>();

  let income = 0;
  let expenses = 0;
  let hoursWorked = 0;
  let daysWorked = 0;
  let paidLeaveDays = 0;
  let unpaidLeaveDays = 0;

  for (const t of entries) {
    if (t.type === 'income') {
      income += t.amount;
      hoursWorked += t.hoursWorked ?? 0;
      daysWorked += t.daysWorked ?? 0;
      paidLeaveDays += t.paidLeaveDays ?? 0;
      unpaidLeaveDays += t.unpaidLeaveDays ?? 0;
    } else {
      expenses += t.amount;
      const key = t.category ?? 'other';
      const current = totals.get(key) ?? { total: 0, count: 0 };
      totals.set(key, { total: current.total + t.amount, count: current.count + 1 });
    }
  }

  const byCategory = [...totals.entries()]
    .map(([category, { total, count }]) => ({
      category,
      total: round(total),
      count,
      share: expenses > 0 ? total / expenses : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    income: round(income),
    expenses: round(expenses),
    balance: round(income - expenses),
    hoursWorked,
    daysWorked,
    paidLeaveDays,
    unpaidLeaveDays,
    averageHourly: hoursWorked > 0 ? round(income / hoursWorked) : null,
    byCategory,
    entries,
  };
}
