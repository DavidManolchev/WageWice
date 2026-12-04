import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '../../theme';

export default function DashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monthly overview</Text>
      <Text style={styles.subtitle}>Income, expenses and work stats will be shown here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  title: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  subtitle: { marginTop: spacing.sm, color: colors.textMuted, textAlign: 'center' },
});
