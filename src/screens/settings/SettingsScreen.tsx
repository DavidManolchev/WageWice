import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import Button from '../../components/Button';
import Card from '../../components/Card';
import InfoRow from '../../components/InfoRow';
import SegmentedControl from '../../components/SegmentedControl';
import SwitchRow from '../../components/SwitchRow';
import { CURRENCIES, type CurrencyCode } from '../../constants/currencies';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { authenticate, getBiometricSupport, type BiometricSupport } from '../../services/biometrics';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';
import { formatMonth, toMonthKey } from '../../utils/format';

const CURRENCY_OPTIONS = (Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => ({
  value: code,
  label: `${code} ${CURRENCIES[code].symbol}`,
}));

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function SettingsScreen() {
  const { user, logout, biometricLock, setBiometricLock } = useAuth();
  const { currency, setCurrency } = usePreferences();
  const [support, setSupport] = useState<BiometricSupport | null>(null);
  const [updatingLock, setUpdatingLock] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getBiometricSupport().then(setSupport);
    }, []),
  );

  const toggleBiometrics = async (enabled: boolean) => {
    if (!support) return;
    setUpdatingLock(true);
    try {
      if (enabled) {
        if (!support.available) {
          Alert.alert(`${support.label} unavailable`, support.reason);
          return;
        }
        const ok = await authenticate(`Confirm to enable ${support.label}`);
        if (!ok) return;
      }
      await setBiometricLock(enabled);
    } catch {
      Alert.alert('Could not update setting', 'Please try again.');
    } finally {
      setUpdatingLock(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Log out?', 'You will need your email and password to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  if (!user) return null;

  const biometricLabel = support?.label ?? 'biometrics';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user.name)}</Text>
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          {user.createdAt ? (
            <Text style={styles.since}>Member since {formatMonth(toMonthKey(new Date(user.createdAt)))}</Text>
          ) : null}
        </View>
      </View>

      <Card title="Preferences">
        <Text style={styles.label}>Currency</Text>
        <SegmentedControl options={CURRENCY_OPTIONS} value={currency} onChange={setCurrency} />
      </Card>

      <Card title="Security">
        <SwitchRow
          label={`Unlock with ${biometricLabel}`}
          description={
            support && !support.available
              ? support.reason
              : `Ask for ${biometricLabel.toLowerCase()} every time you open the app.`
          }
          value={biometricLock}
          onValueChange={toggleBiometrics}
          disabled={!support || updatingLock || (!support.available && !biometricLock)}
        />
      </Card>

      <Card title="About">
        <InfoRow label="Version" value="1.0.0" />
        <InfoRow label="Data" value="Stored in your MockAPI project" />
      </Card>

      <Button title="Log out" variant="danger" onPress={confirmLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontSize: fontSize.xl, fontWeight: '800' },
  profileText: { flex: 1 },
  name: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
  email: { fontSize: fontSize.sm, color: colors.textMuted },
  since: { marginTop: spacing.xs, fontSize: fontSize.xs, color: colors.textMuted },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text, marginBottom: -spacing.sm },
});
