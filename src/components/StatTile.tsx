import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '../theme';

interface StatTileProps {
  emoji: string;
  label: string;
  value: string;
}

export default function StatTile({ emoji, label, value }: StatTileProps) {
  return (
    <View style={styles.tile}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  emoji: { fontSize: fontSize.lg },
  value: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  label: { fontSize: fontSize.xs, color: colors.textMuted },
});
