import { StyleSheet, Text, View } from 'react-native';

import type { AppScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing } from '../../theme';

export default function TransactionDetailsScreen({ route }: AppScreenProps<'TransactionDetails'>) {
  const { id } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transaction #{id}</Text>
      <Text style={styles.subtitle}>Details will be loaded from the API.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  title: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  subtitle: { marginTop: spacing.sm, color: colors.textMuted },
});
