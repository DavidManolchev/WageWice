import { CURRENCIES, DEFAULT_CURRENCY, type CurrencyCode } from '../constants/currencies';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad = (n: number) => String(n).padStart(2, '0');

function groupThousands(value: string) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatMoney(amount: number, currency: CurrencyCode = DEFAULT_CURRENCY) {
  const { symbol, before } = CURRENCIES[currency];
  const [whole, decimals] = Math.abs(amount).toFixed(2).split('.');
  const number = `${groupThousands(whole)}.${decimals}`;
  const sign = amount < 0 ? '-' : '';
  return before ? `${sign}${symbol}${number}` : `${sign}${number} ${symbol}`;
}

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDate(key: string) {
  const date = fromDateKey(key);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
}

export function toMonthKey(value: string | Date) {
  return typeof value === 'string' ? value.slice(0, 7) : toDateKey(value).slice(0, 7);
}

export function formatMonth(monthKey: string) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTHS[(m || 1) - 1]} ${y}`;
}

export function shiftMonth(monthKey: string, delta: number) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export function formatNumber(value: number, maxDecimals = 1) {
  return String(Number(value.toFixed(maxDecimals)));
}
