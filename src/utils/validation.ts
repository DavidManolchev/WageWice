export type Rule<T = Record<string, unknown>> = (value: any, values: T) => string | undefined;

export type Schema<T> = Partial<Record<keyof T, Rule<T>[]>>;

export type FormErrors<T> = Partial<Record<keyof T, string>>;

export function parseNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || value.trim() === '') return NaN;
  return Number(value.trim().replace(',', '.'));
}

const isBlank = (value: unknown) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

export const required =
  (message = 'This field is required.'): Rule<any> =>
  (value) =>
    isBlank(value) ? message : undefined;

export const minLength =
  (min: number, message?: string): Rule<any> =>
  (value) =>
    isBlank(value) || String(value).trim().length >= min
      ? undefined
      : (message ?? `Must be at least ${min} characters.`);

export const maxLength =
  (max: number, message?: string): Rule<any> =>
  (value) =>
    isBlank(value) || String(value).trim().length <= max
      ? undefined
      : (message ?? `Must be at most ${max} characters.`);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const email =
  (message = 'Enter a valid email address.'): Rule<any> =>
  (value) =>
    isBlank(value) || EMAIL_REGEX.test(String(value).trim()) ? undefined : message;

export const containsDigit =
  (message = 'Must contain at least one number.'): Rule<any> =>
  (value) =>
    isBlank(value) || /\d/.test(String(value)) ? undefined : message;

export const matchesField =
  <T>(field: keyof T, message = 'Values do not match.'): Rule<T> =>
  (value, values) =>
    isBlank(value) || value === values[field] ? undefined : message;

export const positiveNumber =
  (message = 'Enter a number greater than 0.'): Rule<any> =>
  (value) => {
    if (isBlank(value)) return undefined;
    const n = parseNumber(value);
    return Number.isFinite(n) && n > 0 ? undefined : message;
  };

export const numberInRange =
  (min: number, max: number, message?: string): Rule<any> =>
  (value) => {
    if (isBlank(value)) return undefined;
    const n = parseNumber(value);
    return Number.isFinite(n) && n >= min && n <= max
      ? undefined
      : (message ?? `Enter a value between ${min} and ${max}.`);
  };

export const maxDecimals =
  (digits: number, message?: string): Rule<any> =>
  (value) => {
    if (isBlank(value)) return undefined;
    const [, decimals = ''] = String(value).trim().replace(',', '.').split('.');
    return decimals.length <= digits ? undefined : (message ?? `Use at most ${digits} decimals.`);
  };

export const when =
  <T>(condition: (values: T) => boolean, ...rules: Rule<T>[]): Rule<T> =>
  (value, values) => {
    if (!condition(values)) return undefined;
    for (const rule of rules) {
      const message = rule(value, values);
      if (message) return message;
    }
    return undefined;
  };

export function validateForm<T extends Record<string, unknown>>(
  values: T,
  schema: Schema<T>,
): FormErrors<T> {
  const errors: FormErrors<T> = {};
  (Object.keys(schema) as (keyof T)[]).forEach((field) => {
    for (const rule of schema[field] ?? []) {
      const message = rule(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  });
  return errors;
}
