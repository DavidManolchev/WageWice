import * as Crypto from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { loginRequest, registerRequest, type RegisterData } from '../api/authApi';
import {
  authenticate,
  isBiometricLockEnabled,
  saveBiometricLock,
} from '../services/biometrics';
import { clearSession, loadSession, saveSession } from '../services/session';
import type { User } from '../types/models';

const RELOCK_AFTER_MS = 60_000;

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isRestoring: boolean;
  isLocked: boolean;
  biometricLock: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  unlock: () => Promise<boolean>;
  setBiometricLock: (enabled: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [biometricLock, setBiometricLockState] = useState(false);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      const [session, lockEnabled] = await Promise.all([loadSession(), isBiometricLockEnabled()]);
      if (!active) return;
      if (session) {
        setUser(session.user);
        setToken(session.token);
        setBiometricLockState(lockEnabled);
        setIsLocked(lockEnabled);
      }
    })()
      .catch(() => {
      })
      .finally(() => {
        if (active) setIsRestoring(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        backgroundedAt.current = Date.now();
      } else if (state === 'active' && backgroundedAt.current !== null) {
        const away = Date.now() - backgroundedAt.current;
        backgroundedAt.current = null;
        if (user && biometricLock && away > RELOCK_AFTER_MS) setIsLocked(true);
      }
    });
    return () => subscription.remove();
  }, [user, biometricLock]);

  const startSession = useCallback(async (nextUser: User) => {
    const nextToken = Crypto.randomUUID();
    await saveSession({ token: nextToken, user: nextUser });
    setToken(nextToken);
    setUser(nextUser);
    setIsLocked(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const loggedIn = await loginRequest(email, password);
      await startSession(loggedIn);
    },
    [startSession],
  );

  const register = useCallback(
    async (data: RegisterData) => {
      const created = await registerRequest(data);
      await startSession(created);
    },
    [startSession],
  );

  const logout = useCallback(async () => {
    await Promise.all([clearSession(), saveBiometricLock(false)]);
    setToken(null);
    setUser(null);
    setBiometricLockState(false);
    setIsLocked(false);
  }, []);

  const unlock = useCallback(async () => {
    const ok = await authenticate('Unlock WageWise');
    if (ok) setIsLocked(false);
    return ok;
  }, []);

  const setBiometricLock = useCallback(async (enabled: boolean) => {
    await saveBiometricLock(enabled);
    setBiometricLockState(enabled);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isRestoring,
      isLocked,
      biometricLock,
      login,
      register,
      logout,
      unlock,
      setBiometricLock,
    }),
    [user, token, isRestoring, isLocked, biometricLock, login, register, logout, unlock, setBiometricLock],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
