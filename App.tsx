import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from './src/theme';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.logo}>WageWise</Text>
      <Text style={styles.tagline}>Track what you earn. Understand what you spend.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.primary,
  },
  logo: {
    fontSize: fontSize.display,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.5,
  },
  tagline: {
    marginTop: spacing.sm,
    fontSize: fontSize.md,
    color: colors.primaryLight,
    textAlign: 'center',
  },
});
