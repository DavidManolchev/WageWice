import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../theme';

export default function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const { signIn } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>WageWise</Text>
        <Text style={styles.subtitle}>Login screen – form coming soon</Text>

        <Pressable style={styles.button} onPress={signIn}>
          <Text style={styles.buttonText}>Continue (demo)</Text>
        </Pressable>

        <Pressable onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>No account? Register</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  subtitle: { fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center' },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: fontSize.md },
  link: { color: colors.primary, textAlign: 'center', fontWeight: '600' },
});
