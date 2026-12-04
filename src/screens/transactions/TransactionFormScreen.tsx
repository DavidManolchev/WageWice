import { StyleSheet, Text, View } from 'react-native';

import type { AppScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing } from '../../theme';

export default function TransactionFormScreen({ route }: AppScreenProps<'TransactionForm'>) {
  const params = route.params;
  const label = params.mode === 'edit' ? `Editing #${params.id}` : `Creating ${params.type}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{label}</Text>
      <Text style={styles.subtitle}>Form fields coming soon.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  title: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  subtitle: { marginTop: spacing.sm, color: colors.textMuted },
});
