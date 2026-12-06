export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'rent'
  | 'bills'
  | 'groceries'
  | 'transport'
  | 'eatingOut'
  | 'health'
  | 'entertainment'
  | 'shopping'
  | 'other';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  title: string;
  amount: number;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt?: string;

  calculated?: boolean;
  hourlyRate?: number | null;
  hoursWorked?: number;
  daysWorked?: number;
  paidLeaveDays?: number;
  unpaidLeaveDays?: number;

  category?: ExpenseCategory;
  recurring?: boolean;
  placeName?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export type TransactionInput = Omit<Transaction, 'id' | 'createdAt'>;
