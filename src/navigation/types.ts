import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ExpenseCategory, TransactionType } from '../types/models';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Transactions: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList>;
  TransactionDetails: { id: string };
  TransactionForm: { mode: 'create'; type: TransactionType } | { mode: 'edit'; id: string };
  CategoryDetails: { category: ExpenseCategory; month: string };
};

export type AuthScreenProps<K extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  K
>;

export type AppScreenProps<K extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  K
>;

export type TabScreenProps<K extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, K>,
  NativeStackScreenProps<AppStackParamList>
>;
