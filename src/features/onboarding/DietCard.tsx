import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { Diet, DietId } from '@/domain/types';
import { makeStyles, radius, useTheme } from '@/theme';

import { useTileAnimation } from './animations';
import { selectionHaptic } from './haptics';

/** Icono de línea por dieta (el contrato `DIETS` solo trae id/label). */
const DIET_ICONS: Record<DietId, IconName> = {
  ninguna: 'utensils',
  vegetariano: 'bowl',
  vegano: 'leaf',
  sin_gluten: 'wheat',
  sin_lactosa: 'milk',
};

export interface DietCardProps {
  diet: Diet;
  /** Posición en la cuadrícula para escalonar la entrada. */
  index: number;
  active: boolean;
  onPress: (id: DietId) => void;
}

/** Tarjeta de dieta seleccionable: icono + etiqueta + check. */
export function DietCard({ diet, index, active, onPress }: DietCardProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const animated = useTileAnimation(index, active);

  return (
    <Animated.View style={[styles.slot, animated]}>
      <Pressable
        testID={`diet-card-${diet.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: active }}
        accessibilityLabel={diet.label}
        onPress={() => {
          selectionHaptic();
          onPress(diet.id);
        }}
        style={[styles.tile, active ? styles.active : styles.inactive]}
      >
        <View style={styles.top}>
          <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
            <Icon name={DIET_ICONS[diet.id]} size={24} color={active ? colors.primaryDeep : colors.ink600} strokeWidth={2.1} />
          </View>
          <View style={[styles.check, active ? styles.checkOn : styles.checkOff]}>
            {active ? <Icon name="check" size={16} color={colors.onPrimary} strokeWidth={3} /> : null}
          </View>
        </View>
        <Text variant="bodyStrong" numberOfLines={2}>
          {diet.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    slot: { flex: 1 },
    tile: { borderRadius: radius.md, gap: 14, minHeight: 132 },
    // Borde activo 3 vs 1.5: se compensa el padding para que el tile no cambie de tamaño.
    inactive: { backgroundColor: c.card, borderColor: c.line, borderWidth: 1.5, padding: 16 },
    active: { backgroundColor: c.primaryMist, borderColor: c.primary, borderWidth: 3, padding: 14.5 },
    top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: c.bg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconWrapActive: { backgroundColor: c.card },
    check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    checkOff: { borderWidth: 2, borderColor: c.ink300 },
    checkOn: { backgroundColor: c.primary },
  }),
);
