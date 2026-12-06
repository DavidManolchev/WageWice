export type CurrencyCode = 'EUR' | 'BGN' | 'USD';

export const CURRENCIES: Record<CurrencyCode, { symbol: string; before: boolean; label: string }> = {
  EUR: { symbol: '€', before: true, label: 'Euro' },
  BGN: { symbol: 'лв.', before: false, label: 'Lev' },
  USD: { symbol: '$', before: true, label: 'US dollar' },
};

export const DEFAULT_CURRENCY: CurrencyCode = 'EUR';
