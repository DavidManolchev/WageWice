import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TabScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../theme';

export default function TransactionsScreen({ navigation }: TabScreenProps<'Transactions'>) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transactions</Text>
      <Text style={styles.subtitle}>The list of incomes and expenses will live here.</Text>

      {/* temporary links to check the stack navigation */}
      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('TransactionDetails', { id: '1' })}
      >
        <Text style={styles.buttonText}>Open details #1</Text>
      </Pressable>
      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('TransactionForm', { mode: 'create', type: 'expense' })}
      >
        <Text style={styles.buttonText}>Add expense</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  subtitle: { color: colors.textMuted, textAlign: 'center' },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  buttonText: { color: colors.white, fontWeight: '600' },
});
