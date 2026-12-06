import * as SecureStore from 'expo-secure-store';

import type { User } from '../types/models';

const SESSION_KEY = 'wagewise.session';

export interface Session {
  token: string;
  user: User;
}

export async function saveSession(session: Session) {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<Session>;
    if (!parsed.token || !parsed.user?.id) return null;

    return parsed as Session;
  } catch {
    return null;
  }
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
