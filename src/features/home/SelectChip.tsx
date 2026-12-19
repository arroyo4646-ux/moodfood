import { Pressable } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

export interface SelectChipProps {
  label: string;
  /** Emoji o símbolo (p. ej. el símbolo de presupuesto "$"). */
  leading?: string;
  selected: boolean;
  onPress: () => void;
  accessibilityHint?: string;
  testID?: string;
}

/** Píldora seleccionable para tipos de comida y presupuestos. */
export function SelectChip({ label, leading, selected, onPress, accessibilityHint, testID }: SelectChipProps) {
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
