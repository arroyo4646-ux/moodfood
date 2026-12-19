import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { radius, shadows, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type ButtonVariant = 'ink' | 'brand' | 'outline';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Botón de acción principal, 58 pt de alto y esquinas de píldora. */
export function Button({ label, onPress, variant = 'ink', icon, disabled, style, testID }: ButtonProps) {
  const { colors } = useTheme();
  const palette = {
    ink: { bg: colors.ink900, fg: colors.card, border: undefined as string | undefined },
    brand: { bg: colors.primary, fg: colors.onPrimary, border: undefined as string | undefined },
    outline: { bg: colors.card, fg: colors.ink900, border: colors.primary as string | undefined },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      testID={testID}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: palette.bg, borderColor: palette.border ?? 'transparent', opacity: disabled ? 0.45 : pressed ? 0.88 : 1 },
        variant !== 'outline' && shadows.soft,
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={22} color={palette.fg} strokeWidth={2.4} /> : null}
      <Text variant="bodyStrong" color={palette.fg}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 58,
    borderRadius: radius.pill,
    borderWidth: 2,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
});
