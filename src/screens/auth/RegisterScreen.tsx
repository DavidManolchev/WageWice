import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getErrorMessage } from '../../api/client';
import AuthHeader from '../../components/AuthHeader';
import Button from '../../components/Button';
import FormScreen from '../../components/FormScreen';
import PasswordToggle from '../../components/PasswordToggle';
import TextField from '../../components/TextField';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../theme';
import {
  containsDigit,
  email,
  matchesField,
  maxLength,
  minLength,
  required,
  type Schema,
} from '../../utils/validation';

type RegisterValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const schema: Schema<RegisterValues> = {
  name: [required('Name is required.'), minLength(2), maxLength(40)],
  email: [required('Email is required.'), email()],
  password: [
    required('Password is required.'),
    minLength(6, 'Password must be at least 6 characters.'),
    containsDigit('Password must contain at least one number.'),
  ],
  confirmPassword: [
    required('Please repeat your password.'),
    matchesField<RegisterValues>('password', 'Passwords do not match.'),
  ],
};

export default function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { register } = useAuth();
  const form = useForm<RegisterValues>(
    { name: '', email: '', password: '', confirmPassword: '' },
    schema,
  );
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!form.validate()) return;

    setServerError(null);
    setSubmitting(true);
    try {
      const { name, email: userEmail, password } = form.values;
      await register({ name, email: userEmail, password });
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <FormScreen edges={['top', 'bottom']}>
      <AuthHeader title="Create account" subtitle="Start tracking your hours, pay and expenses." />

      <TextField
        label="Full name"
        placeholder="e.g. Ivan Petrov"
        autoComplete="name"
        value={form.values.name}
        onChangeText={(text: string) => form.setValue('name', text)}
        onBlur={() => form.touch('name')}
        error={form.errorFor('name')}
      />

      <TextField
        label="Email"
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={form.values.email}
        onChangeText={(text: string) => form.setValue('email', text)}
        onBlur={() => form.touch('email')}
        error={form.errorFor('email')}
      />

      <TextField
        label="Password"
        placeholder="At least 6 characters"
        secureTextEntry={!showPassword}
        autoComplete="new-password"
        value={form.values.password}
        onChangeText={(text: string) => form.setValue('password', text)}
        onBlur={() => form.touch('password')}
        error={form.errorFor('password')}
        hint="Use 6+ characters with at least one number."
        right={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
      />

      <TextField
        label="Confirm password"
        placeholder="Repeat your password"
        secureTextEntry={!showPassword}
        autoComplete="new-password"
        value={form.values.confirmPassword}
        onChangeText={(text: string) => form.setValue('confirmPassword', text)}
        onBlur={() => form.touch('confirmPassword')}
        onSubmitEditing={handleRegister}
        error={form.errorFor('confirmPassword')}
      />

      {serverError ? (
        <View style={styles.serverError}>
          <Text style={styles.serverErrorText}>{serverError}</Text>
        </View>
      ) : null}

      <Button title="Create account" onPress={handleRegister} loading={submitting} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already registered?</Text>
        <Button title="Log in" variant="ghost" compact onPress={() => navigation.goBack()} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  serverError: {
    backgroundColor: colors.expenseBg,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  serverErrorText: { color: colors.expense, fontSize: fontSize.sm, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  footerText: { color: colors.textMuted },
});
