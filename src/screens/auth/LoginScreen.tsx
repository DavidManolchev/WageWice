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
import { email, required, type Schema } from '../../utils/validation';

type LoginValues = { email: string; password: string };

const schema: Schema<LoginValues> = {
  email: [required('Email is required.'), email()],
  password: [required('Password is required.')],
};

export default function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const { login } = useAuth();
  const form = useForm<LoginValues>({ email: '', password: '' }, schema);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!form.validate()) return;

    setServerError(null);
    setSubmitting(true);
    try {
      await login(form.values.email, form.values.password);
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <FormScreen edges={['top', 'bottom']} contentContainerStyle={styles.content}>
      <AuthHeader title="Welcome back" subtitle="Log in to see your earnings and spending." />

      <TextField
        label="Email"
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="next"
        value={form.values.email}
        onChangeText={(text: string) => form.setValue('email', text)}
        onBlur={() => form.touch('email')}
        error={form.errorFor('email')}
      />

      <TextField
        label="Password"
        placeholder="Your password"
        secureTextEntry={!showPassword}
        autoComplete="password"
        returnKeyType="done"
        value={form.values.password}
        onChangeText={(text: string) => form.setValue('password', text)}
        onBlur={() => form.touch('password')}
        onSubmitEditing={handleLogin}
        error={form.errorFor('password')}
        right={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
      />

      {serverError ? (
        <View style={styles.serverError}>
          <Text style={styles.serverErrorText}>{serverError}</Text>
        </View>
      ) : null}

      <Button title="Log in" onPress={handleLogin} loading={submitting} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account?</Text>
        <Button title="Create one" variant="ghost" compact onPress={() => navigation.navigate('Register')} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  serverError: {
    backgroundColor: colors.expenseBg,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  serverErrorText: { color: colors.expense, fontSize: fontSize.sm, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  footerText: { color: colors.textMuted },
});
