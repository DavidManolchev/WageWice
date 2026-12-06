import { useCallback, useMemo, useState } from 'react';

import { validateForm, type FormErrors, type Schema } from '../utils/validation';

export function useForm<T extends Record<string, unknown>>(initialValues: T, schema: Schema<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

  const allErrors = useMemo<FormErrors<T>>(() => validateForm(values, schema), [values, schema]);
  const isValid = Object.values(allErrors).every((message) => !message);

  const setValue = useCallback(<K extends keyof T>(field: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  }, []);

  const touch = useCallback((field: keyof T) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const errorFor = useCallback(
    (field: keyof T) => (touched[field] || submitted ? allErrors[field] : undefined),
    [allErrors, touched, submitted],
  );

  const validate = useCallback(() => {
    setSubmitted(true);
    return isValid;
  }, [isValid]);

  const reset = useCallback((next: T) => {
    setValues(next);
    setTouched({});
    setSubmitted(false);
  }, []);

  return { values, setValue, touch, errorFor, validate, reset, isValid };
}
