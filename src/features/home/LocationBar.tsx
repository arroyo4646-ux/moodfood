import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { LocationStatus } from '@/store/locationStore';
import { makeStyles, radius, useTheme } from '@/theme';

export interface LocationBarProps {
  status: LocationStatus;
  /** Barrio/zona resuelto (p. ej. "Tres Cantos, Madrid"). */
  label: string | null;
  /** false = iOS ya no mostrará el permiso; hay que abrir Ajustes. */
  canAskAgain?: boolean | null;
  onRequest: () => void;
  onOpenSettings?: () => void;
}

/** Barra de ubicación: pide el permiso o muestra la zona activa. */
export function LocationBar({
  status,
  label,
  canAskAgain,
  onRequest,
  onOpenSettings,
}: LocationBarProps) {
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

  const needsSettings = status === 'denied' && canAskAgain === false;
  const requesting = status === 'requesting';
  let text = 'Usar mi ubicación';
  let accessibilityLabel = 'Usar mi ubicación';
  if (needsSettings) {
    text = 'Ubicación desactivada · Abrir Ajustes';
    accessibilityLabel = 'Abrir Ajustes para activar la ubicación';
  } else if (status === 'denied') {
    text = 'Ubicación desactivada · activa para ver lo que tienes cerca';
    accessibilityLabel = 'Volver a pedir permiso de ubicación';
  } else if (requesting) {
    text = 'Pidiendo permiso de ubicación…';
    accessibilityLabel = 'Pidiendo permiso de ubicación';
  } else if (status === 'unavailable') {
    text = 'No pudimos obtener tu ubicación · Reintentar';
    accessibilityLabel = 'Reintentar obtener tu ubicación';
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: requesting }}
      disabled={requesting}
      testID="location-bar-cta"
      onPress={needsSettings && onOpenSettings ? onOpenSettings : onRequest}
      style={({ pressed }) => [
        styles.row,
        styles.cta,
        (pressed || requesting) && styles.pressed,
      ]}
    >
      <Icon name="pin" size={16} color={colors.primaryDeep} strokeWidth={2.2} />
      <Text variant="caption" color={colors.primaryDeep} style={styles.text}>
        {text}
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
    pressed: { opacity: 0.7 },
    text: { flexShrink: 1 },
  }),
);
