/**
 * Design tokens de Moodfood.
 *
 * - Componentes nuevos: `const { colors } = useTheme()` o `makeStyles((c) => …)` (se adaptan a claro/oscuro).
 * - `colors` (estático, paleta CLARA) queda solo para código que no puede usar hooks; no lo uses en pantallas.
 */
import { lightColors } from './palettes';

export { darkColors, lightColors, type ThemeColors } from './palettes';
export { makeStyles, ThemeProvider, useTheme, type Scheme, type Theme } from './ThemeProvider';

/** @deprecated Paleta clara fija. Usa useTheme().colors para que funcione el modo oscuro. */
export const colors = lightColors;

export const radius = { sm: 12, md: 20, lg: 32, pill: 999 } as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  displayBold: 'BricolageGrotesque_700Bold',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const shadows = {
  card: {
    shadowColor: '#261713',
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
  soft: {
    shadowColor: '#261713',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;

/** Ancho de contenido en pantallas de 440 pt (iPhone 17 Pro Max); en otras se adapta con flex. */
export const SCREEN_PADDING = 24;
