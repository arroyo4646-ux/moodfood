import { useMemo } from 'react';
import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { fonts, useTheme, type ThemeColors } from '@/theme';

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'caption' | 'label';

const variants = (c: ThemeColors): Record<TextVariant, TextStyle> => ({
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, letterSpacing: -1.2, color: c.ink900 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32, letterSpacing: -1, color: c.ink900 },
  heading: { fontFamily: fonts.displayBold, fontSize: 19, lineHeight: 24, letterSpacing: -0.4, color: c.ink900 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: c.ink600 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, color: c.ink900 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: c.ink600 },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: c.ink600,
  },
});

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
}

/** Texto con las tipografías de Appukis (Bricolage Grotesque + Inter) y colores del tema activo. */
export function Text({ variant = 'body', color, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const base = useMemo(() => variants(colors), [colors]);
  return <RNText {...rest} style={[base[variant], color ? { color } : null, style]} />;
}
