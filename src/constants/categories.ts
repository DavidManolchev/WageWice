import type { ExpenseCategory } from '../types/models';

export interface CategoryMeta {
  key: ExpenseCategory;
  label: string;
  emoji: string;
  color: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: 'rent', label: 'Rent', emoji: '🏠', color: '#7C3AED' },
  { key: 'bills', label: 'Bills', emoji: '💡', color: '#F59E0B' },
  { key: 'groceries', label: 'Groceries', emoji: '🛒', color: '#16A34A' },
  { key: 'transport', label: 'Transport', emoji: '🚗', color: '#2563EB' },
  { key: 'eatingOut', label: 'Eating out', emoji: '🍽️', color: '#EA580C' },
  { key: 'health', label: 'Health', emoji: '💊', color: '#DB2777' },
  { key: 'entertainment', label: 'Fun', emoji: '🎬', color: '#0891B2' },
  { key: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#9333EA' },
  { key: 'other', label: 'Other', emoji: '📦', color: '#64748B' },
];

const FALLBACK = CATEGORIES[CATEGORIES.length - 1];

export function getCategory(key?: ExpenseCategory): CategoryMeta {
  return CATEGORIES.find((c) => c.key === key) ?? FALLBACK;
}

export const INCOME_EMOJI = '💼';
