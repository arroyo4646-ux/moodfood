import { Pressable } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

export interface SelectChipProps {
  label: string;
  /** Icono de línea opcional (tipos de comida). */
  icon?: IconName;
  /** Símbolo corto opcional (p. ej. "$" de presupuesto). */
  leading?: string;
  selected: boolean;
  onPress: () => void;
  accessibilityHint?: string;
  testID?: string;
}

/** Píldora seleccionable para tipos de comida y presupuestos. */
export function SelectChip({ label, icon, leading, selected, onPress, accessibilityHint, testID }: SelectChipProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const fg = selected ? colors.primaryDeep : colors.ink900;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected }}
      testID={testID}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2.2} /> : null}
      {leading ? (
        <Text variant="bodyStrong" color={fg} style={styles.chipLeading}>
          {leading}
        </Text>
      ) : null}
      <Text variant="bodyStrong" color={fg} style={{ fontSize: 15, lineHeight: 20 }}>
        {label}
      </Text>
    </Pressable>
  );
}
