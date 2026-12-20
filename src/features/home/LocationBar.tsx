import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { LocationStatus } from '@/store/locationStore';
import { makeStyles, radius, useTheme } from '@/theme';

export interface LocationBarProps {
  status: LocationStatus;
  /** Barrio/zona resuelto (p. ej. "Tres Cantos, Madrid"). */
  label: string | null;
  onRequest: () => void;
}

/** Barra de ubicación: pide el permiso o muestra la zona activa. */
export function LocationBar({ status, label, onRequest }: LocationBarProps) {
  const { colors } = useTheme();
  const styles = useStyles();

  if (status === 'granted' && label) {
    return (
      <View style={styles.row} testID="location-bar-active">
        <Icon name="pin" size={16} color={colors.primaryDeep} strokeWidth={2.2} />
        <Text variant="caption" color={colors.ink900} style={styles.text} numberOfLines={1}>
          {label}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Usar mi ubicación"
      testID="location-bar-cta"
      onPress={onRequest}
      style={({ pressed }) => [styles.row, styles.cta, pressed && styles.pressed]}
    >
      <Icon name="pin" size={16} color={colors.primaryDeep} strokeWidth={2.2} />
      <Text variant="caption" color={colors.primaryDeep} style={styles.text}>
        {status === 'denied' ? 'Ubicación desactivada · activa para ver lo que tienes cerca' : 'Usar mi ubicación'}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
    },
    cta: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: c.primaryMist,
    },
    pressed: { opacity: 0.85 },
    text: { flexShrink: 1 },
  }),
);
