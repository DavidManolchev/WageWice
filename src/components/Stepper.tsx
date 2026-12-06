import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '../theme';

interface StepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  error?: string;
}

export default function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 31,
  step = 1,
  suffix,
  error,
}: StepperProps) {
  const canDecrease = value - step >= min;
  const canIncrease = value + step <= max;

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.controls, !!error && styles.controlsError]}>
          <Pressable
            accessibilityLabel={`Decrease ${label}`}
            disabled={!canDecrease}
            onPress={() => onChange(value - step)}
            style={[styles.button, !canDecrease && styles.disabled]}
            hitSlop={6}
          >
            <Text style={styles.buttonText}>−</Text>
          </Pressable>
          <Text style={styles.value} accessibilityLiveRegion="polite">
            {value}
            {suffix ? ` ${suffix}` : ''}
          </Text>
          <Pressable
            accessibilityLabel={`Increase ${label}`}
            disabled={!canIncrease}
            onPress={() => onChange(value + step)}
            style={[styles.button, !canIncrease && styles.disabled]}
            hitSlop={6}
          >
            <Text style={styles.buttonText}>+</Text>
          </Pressable>
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { flex: 1, fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  controlsError: { borderColor: colors.danger },
  button: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: fontSize.xl, color: colors.primary, fontWeight: '600' },
  disabled: { opacity: 0.3 },
  value: {
    minWidth: 64,
    textAlign: 'center',
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.text,
  },
  error: { fontSize: fontSize.xs, color: colors.danger },
});
