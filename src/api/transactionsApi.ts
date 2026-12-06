import type { Transaction, TransactionInput } from '../types/models';
import { api, isNotFound } from './client';

const toNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const toOptionalNumber = (value: unknown) =>
  value === undefined || value === null || value === '' ? undefined : toNumber(value);

function normalize(raw: Transaction): Transaction {
  return {
    ...raw,
    id: String(raw.id),
    userId: String(raw.userId),
    amount: toNumber(raw.amount),
    hourlyRate: toOptionalNumber(raw.hourlyRate),
    hoursWorked: toOptionalNumber(raw.hoursWorked),
    daysWorked: toOptionalNumber(raw.daysWorked),
    paidLeaveDays: toOptionalNumber(raw.paidLeaveDays),
    unpaidLeaveDays: toOptionalNumber(raw.unpaidLeaveDays),
    latitude: toOptionalNumber(raw.latitude) ?? null,
    longitude: toOptionalNumber(raw.longitude) ?? null,
  };
}

function byNewest(a: Transaction, b: Transaction) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return (a.createdAt ?? '') < (b.createdAt ?? '') ? 1 : -1;
}

export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  try {
    const data = await api.get<Transaction[]>(`/transactions?userId=${encodeURIComponent(userId)}`);
    return data
      .map(normalize)
      .filter((t) => t.userId === String(userId))
      .sort(byNewest);
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
}

export async function fetchTransaction(id: string): Promise<Transaction> {
  return normalize(await api.get<Transaction>(`/transactions/${id}`));
}

export async function createTransaction(input: TransactionInput): Promise<Transaction> {
  const created = await api.post<Transaction>('/transactions', {
    ...input,
    createdAt: new Date().toISOString(),
  });
  return normalize(created);
}

export async function updateTransaction(id: string, input: TransactionInput): Promise<Transaction> {
  const updated = await api.put<Transaction>(`/transactions/${id}`, {
    ...input,
    updatedAt: new Date().toISOString(),
  });
  return normalize(updated);
}

export async function deleteTransaction(id: string): Promise<void> {
  await api.delete(`/transactions/${id}`);
}
