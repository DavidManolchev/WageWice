import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CategoryDetailsScreen from '../screens/transactions/CategoryDetailsScreen';
import TransactionDetailsScreen from '../screens/transactions/TransactionDetailsScreen';
import TransactionFormScreen from '../screens/transactions/TransactionFormScreen';
import { colors } from '../theme';
import MainTabs from './MainTabs';
import type { AppScreenProps, AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

function formTitle(params: AppStackParamList['TransactionForm']) {
  if (params.mode === 'edit') return 'Edit entry';
  return params.type === 'income' ? 'New income' : 'New expense';
}

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '700' },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="TransactionDetails"
        component={TransactionDetailsScreen}
        options={{ title: 'Details' }}
      />
      <Stack.Screen
        name="TransactionForm"
        component={TransactionFormScreen}
        options={({ route }: AppScreenProps<'TransactionForm'>) => ({
          title: formTitle(route.params),
          presentation: 'modal',
        })}
      />
      <Stack.Screen
        name="CategoryDetails"
        component={CategoryDetailsScreen}
        options={{ title: 'Category' }}
      />
    </Stack.Navigator>
  );
}
