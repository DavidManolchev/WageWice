import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ENABLED_KEY = 'wagewise.biometricLock';

export interface BiometricSupport {
  available: boolean;
  label: string;
  reason?: string;
}

function labelFor(types: LocalAuthentication.AuthenticationType[]) {
  const { FACIAL_RECOGNITION, FINGERPRINT } = LocalAuthentication.AuthenticationType;
  if (types.includes(FACIAL_RECOGNITION)) return Platform.OS === 'ios' ? 'Face ID' : 'Face unlock';
  if (types.includes(FINGERPRINT)) return Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
  return 'Biometrics';
}

export async function getBiometricSupport(): Promise<BiometricSupport> {
  try {
    if (!(await LocalAuthentication.hasHardwareAsync())) {
      return {
        available: false,
        label: 'Biometrics',
        reason: "This device doesn't support biometric authentication.",
      };
    }

    const label = labelFor(await LocalAuthentication.supportedAuthenticationTypesAsync());

    if (!(await LocalAuthentication.isEnrolledAsync())) {
      return {
        available: false,
        label,
        reason: `No ${label.toLowerCase()} is set up yet. Add one in your device settings first.`,
      };
    }

    return { available: true, label };
  } catch {
    return { available: false, label: 'Biometrics', reason: 'Biometrics could not be checked.' };
  }
}

export async function authenticate(promptMessage: string) {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });
    return result.success;
  } catch {
    return false;
  }
}

export async function isBiometricLockEnabled() {
  return (await SecureStore.getItemAsync(ENABLED_KEY)) === 'true';
}

export async function saveBiometricLock(enabled: boolean) {
  if (enabled) {
    await SecureStore.setItemAsync(ENABLED_KEY, 'true');
  } else {
    await SecureStore.deleteItemAsync(ENABLED_KEY);
  }
}
