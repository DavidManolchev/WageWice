import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { getBiometricSupport } from '../services/biometrics';
import { colors, fontSize, radius, spacing } from '../theme';

const logo = require('../../assets/icon.png');

/** Covers the app until the user passes the biometric check. */
export default function LockScreen() {
  const { user, unlock, logout } = useAuth();
  const [label, setLabel] = useState('biometrics');
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);

  const tryUnlock = async () => {
    setChecking(true);
    const ok = await unlock();
    setChecking(false);
    setFailed(!ok);
  };

  // prompt immediately when the lock screen appears
  useEffect(() => {
    getBiometricSupport().then((support) => setLabel(support.label));
    tryUnlock();
  }, []);

  const switchToPassword = () => {
    Alert.alert('Log in with password?', 'You will be logged out and can sign in with your email and password.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image source={logo} style={styles.logo} />
        <Text style={styles.title}>WageWise is locked</Text>
        <Text style={styles.subtitle}>
          {user ? `Welcome back, ${user.name.split(' ')[0]}.` : ''} Unlock with {label} to continue.
        </Text>
        {failed ? <Text style={styles.failed}>Authentication was cancelled or failed.</Text> : null}
      </View>

      <View style={styles.actions}>
        <Button title={`Unlock with ${label}`} onPress={tryUnlock} loading={checking} />
        <Button title="Use password instead" variant="ghost" onPress={switchToPassword} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  logo: { width: 88, height: 88, borderRadius: radius.lg, marginBottom: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center' },
  failed: { marginTop: spacing.sm, color: colors.danger, fontSize: fontSize.sm },
  actions: { gap: spacing.sm },
});
