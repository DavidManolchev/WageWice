import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { User } from '../types/models';

interface AuthContextValue {
  user: User | null;
  signIn: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// TODO: replace the fake user with real login/register against the API.
const DEMO_USER: User = {
  id: 'demo',
  name: 'Demo User',
  email: 'demo@wagewise.app',
  createdAt: new Date().toISOString(),
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      signIn: () => setUser(DEMO_USER),
      signOut: () => setUser(null),
    }),
    [user],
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
