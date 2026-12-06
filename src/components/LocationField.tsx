import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCoords, getCurrentPlace, type PlaceResult } from '../services/location';
import { colors, fontSize, radius, spacing } from '../theme';
import Button from './Button';
import TextField from './TextField';

interface LocationFieldProps {
  placeName: string;
  latitude: number | null;
  longitude: number | null;
  onChangePlaceName: (text: string) => void;
  onBlur?: () => void;
  onLocationChange: (place: PlaceResult | null) => void;
  error?: string;
}

export default function LocationField({
  placeName,
  latitude,
  longitude,
  onChangePlaceName,
  onBlur,
  onLocationChange,
  error,
}: LocationFieldProps) {
  const [locating, setLocating] = useState(false);
  const hasCoords = latitude !== null && longitude !== null;

  const detect = async () => {
    setLocating(true);
    try {
      onLocationChange(await getCurrentPlace());
    } catch (err) {
      Alert.alert('Location unavailable', err instanceof Error ? err.message : String(err));
    } finally {
      setLocating(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <TextField
        label="Where did you pay? (optional)"
        placeholder="e.g. Kaufland, Stara Zagora"
        value={placeName}
        onChangeText={onChangePlaceName}
        onBlur={onBlur}
        error={error}
      />

      {hasCoords ? (
        <View style={styles.pinned}>
          <Text style={styles.pinnedText} numberOfLines={1}>
            📍 {formatCoords(latitude, longitude)}
          </Text>
          <Pressable onPress={() => onLocationChange(null)} hitSlop={8} accessibilityRole="button">
            <Text style={styles.clear}>Remove</Text>
          </Pressable>
        </View>
      ) : null}

      <Button
        title={hasCoords ? '📍 Update to current location' : '📍 Use my current location'}
        variant="secondary"
        compact
        loading={locating}
        onPress={detect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  pinned: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  pinnedText: { flex: 1, fontSize: fontSize.xs, color: colors.textMuted },
  clear: { fontSize: fontSize.xs, fontWeight: '700', color: colors.danger },
});
