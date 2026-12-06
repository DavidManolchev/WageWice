import * as Crypto from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loginRequest, registerRequest, type RegisterData } from '../api/authApi';
import { clearSession, loadSession, saveSession } from '../services/session';
import type { User } from '../types/models';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  /** true while the saved session is being read on app start */
  isRestoring: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  // auto-login: restore the session saved on a previous launch
  useEffect(() => {
    let active = true;

    loadSession()
      .then((session) => {
        if (active && session) {
          setUser(session.user);
          setToken(session.token);
        }
      })
      .finally(() => {
        if (active) setIsRestoring(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const startSession = useCallback(async (nextUser: User) => {
    const nextToken = Crypto.randomUUID();
    await saveSession({ token: nextToken, user: nextUser });
    setToken(nextToken);
    setUser(nextUser);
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
    await clearSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isRestoring, login, register, logout }),
    [user, token, isRestoring, login, register, logout],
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
