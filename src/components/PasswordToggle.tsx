import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, spacing } from '../theme';

export default function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      hitSlop={8}
      style={styles.toggle}
      accessibilityLabel={visible ? 'Hide password' : 'Show password'}
    >
      <Text style={styles.text}>{visible ? 'Hide' : 'Show'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toggle: { paddingHorizontal: spacing.md },
  text: { color: colors.primary, fontWeight: '700', fontSize: fontSize.sm },
});
