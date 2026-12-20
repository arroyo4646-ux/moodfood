import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { GlovoLogo } from '@/components/food/FoodImages';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { DeliveryApp, DeliveryAppId } from '@/domain/types';
import { makeStyles, radius, useTheme } from '@/theme';

import { useTileAnimation } from './animations';
import { selectionHaptic } from './haptics';

export interface DeliveryTileProps {
  app: DeliveryApp;
  /** Posición en la cuadrícula para escalonar la entrada. */
  index: number;
  active: boolean;
  onPress: (id: DeliveryAppId) => void;
}

/** Tarjeta de app de delivery: logo real de Glovo sobre su amarillo de marca + nombre + check. */
export function DeliveryTile({ app, index, active, onPress }: DeliveryTileProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const animated = useTileAnimation(index, active);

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
          <View style={[styles.logoBox, { backgroundColor: app.color }]}>
            <GlovoLogo style={styles.logo} testID="delivery-tile-glovo-logo" />
          </View>
          <View style={[styles.check, active ? styles.checkOn : styles.checkOff]}>
            {active ? <Icon name="check" size={16} color={colors.onPrimary} strokeWidth={3} /> : null}
          </View>
        </View>
        <View style={styles.textBlock}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {app.name}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            Entrega cerca de ti
          </Text>
        </View>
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
    logoBox: {
      height: 46,
      paddingHorizontal: 12,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logo: { width: 58, height: 20 },
    textBlock: { gap: 2 },
    check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    checkOff: { borderWidth: 2, borderColor: c.ink300 },
    checkOn: { backgroundColor: c.primary },
  }),
);
