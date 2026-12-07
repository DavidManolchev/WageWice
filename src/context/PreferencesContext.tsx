import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { CURRENCIES, DEFAULT_CURRENCY, type CurrencyCode } from '../constants/currencies';

const STORAGE_KEY = 'wagewise.preferences';

interface Preferences {
  currency: CurrencyCode;
}

interface PreferencesContextValue extends Preferences {
  setCurrency: (currency: CurrencyCode) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>({ currency: DEFAULT_CURRENCY });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<Preferences>;
        if (saved.currency && saved.currency in CURRENCIES) {
          setPreferences((prev) => ({ ...prev, currency: saved.currency as CurrencyCode }));
        }
      })
      .catch(() => {
      });
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setPreferences((prev) => {
      const next = { ...prev, currency };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ ...preferences, setCurrency }), [preferences, setCurrency]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used inside <PreferencesProvider>');
  }
  return ctx;
}
