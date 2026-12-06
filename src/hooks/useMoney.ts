import { useCallback } from 'react';

import { DEFAULT_CURRENCY } from '../constants/currencies';
import { formatMoney } from '../utils/format';

export function useMoney() {
  // TODO: read the currency from user preferences once settings exist
  return useCallback((amount: number) => formatMoney(amount, DEFAULT_CURRENCY), []);
}
