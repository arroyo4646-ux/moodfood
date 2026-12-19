import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useThemeStore } from '@/store/themeStore';

import { darkColors, lightColors, type ThemeColors } from './palettes';

export type Scheme = 'light' | 'dark';

export interface Theme {
  colors: ThemeColors;
  scheme: Scheme;
  isDark: boolean;
}

const ThemeContext = createContext<Theme>({ colors: lightColors, scheme: 'light', isDark: false });

/** Resuelve claro/oscuro según la preferencia del usuario (Sistema, Claro u Oscuro). */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const appearance = useThemeStore((s) => s.appearance);
  const scheme: Scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  const value = useMemo<Theme>(
    () => ({ colors: scheme === 'dark' ? darkColors : lightColors, scheme, isDark: scheme === 'dark' }),
    [scheme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => useContext(ThemeContext);

/**
 * Hojas de estilo que dependen del tema. Se declara a nivel de módulo:
 *   const useStyles = makeStyles((c) => StyleSheet.create({ box: { backgroundColor: c.card } }));
 * y dentro del componente: `const styles = useStyles();`
 */
export function makeStyles<T>(factory: (c: ThemeColors) => T): () => T {
  return function useStyles() {
    const { colors } = useTheme();
    return useMemo(() => factory(colors), [colors]);
  };
}
