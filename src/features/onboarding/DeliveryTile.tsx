import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { DeliveryApp, DeliveryAppId } from '@/domain/types';
import { fonts, lightColors, makeStyles, radius, useTheme } from '@/theme';

import { useTileAnimation } from './animations';
import { selectionHaptic } from './haptics';

/** Texto legible sobre el color de marca (los colores no cambian con el tema). */
function readableOn(hex: string): string {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? lightColors.ink900 : lightColors.onPrimary;
}

export interface DeliveryTileProps {
  app: DeliveryApp;
  /** Posición en la cuadrícula para escalonar la entrada. */
  index: number;
  active: boolean;
  onPress: (id: DeliveryAppId) => void;
}

/** Tarjeta de app de delivery: monograma con el color de marca + nombre + check. */
export function DeliveryTile({ app, index, active, onPress }: DeliveryTileProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const animated = useTileAnimation(index, active);
  const fg = readableOn(app.color);

  return (
    <Animated.View style={[styles.slot, animated]}>
      <Pressable
        testID={`delivery-tile-${app.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: active }}
        accessibilityLabel={app.name}
        onPress={() => {
          selectionHaptic();
          onPress(app.id);
        }}
        style={[styles.tile, active ? styles.active : styles.inactive]}
      >
        <View style={styles.top}>
          <View style={[styles.monogram, { backgroundColor: app.color }]}>
            <Text style={[styles.monogramText, { color: fg }]}>{app.name.charAt(0)}</Text>
          </View>
          <View style={[styles.check, active ? styles.checkOn : styles.checkOff]}>
            {active ? <Icon name="check" size={16} color={colors.onPrimary} strokeWidth={3} /> : null}
          </View>
        </View>
        <Text variant="bodyStrong" numberOfLines={1}>
          {app.name}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    slot: { flex: 1 },
    tile: { borderRadius: radius.md, gap: 14, minHeight: 132 },
    inactive: { backgroundColor: c.card, borderColor: c.line, borderWidth: 1.5, padding: 16 },
    active: { backgroundColor: c.primaryMist, borderColor: c.primary, borderWidth: 3, padding: 14.5 },
    top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    monogram: {
      width: 46,
      height: 46,
      borderRadius: 23,
      alignItems: 'center',
      justifyContent: 'center',
    },
    monogramText: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 24 },
    check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    checkOff: { borderWidth: 2, borderColor: c.ink300 },
    checkOn: { backgroundColor: c.primary },
  }),
);
