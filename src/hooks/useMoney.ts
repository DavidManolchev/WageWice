import { useCallback } from 'react';

import { usePreferences } from '../context/PreferencesContext';
import { formatMoney } from '../utils/format';

export function useMoney() {
  const { currency } = usePreferences();
  return useCallback((amount: number) => formatMoney(amount, currency), [currency]);
}
