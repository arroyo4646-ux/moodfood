/** Paletas de Moodfood. Mismas claves en claro y oscuro: los componentes leen `useTheme().colors`. */

export interface ThemeColors {
  primary: string;
  primaryDeep: string;
  primarySoft: string;
  primaryMist: string;

  /** Texto principal (oscuro en claro, claro en oscuro). */
  ink900: string;
  ink600: string;
  ink300: string;
  line: string;

  bg: string;
  card: string;
  /** Superficie muy oscura (bloques de código, fondos). */
  dark: string;

  nope: string;
  like: string;
  gold: string;

  /** Texto/iconos sobre fondos `primary` (siempre claro). */
  onPrimary: string;
  white: string;
  black: string;
}

export const lightColors: ThemeColors = {
  primary: '#FF6B3D', // Naranja caliente (apetitoso)
  primaryDeep: '#E84A1F',
  primarySoft: '#FFE0D3',
  primaryMist: '#FFF3EE',

  ink900: '#261713',
  ink600: '#6E5147',
  ink300: '#B99A8E',
  line: '#F2E0D8',

  bg: '#FFF8F4',
  card: '#FFFFFF',
  dark: '#1C110C',

  nope: '#FF6B5E',
  like: '#2EC49B',
  gold: '#F6B73C',

  onPrimary: '#FFFFFF',
  white: '#FFFFFF',
  black: '#000000',
};

export const darkColors: ThemeColors = {
  primary: '#FF7A4D',
  primaryDeep: '#FF936F',
  primarySoft: '#3A2118',
  primaryMist: '#221310',

  ink900: '#F6E9E3',
  ink600: '#C2A79B',
  ink300: '#7A5E52',
  line: '#3A2A23',

  bg: '#140C09',
  card: '#1E130E',
  dark: '#080403',

  nope: '#FF8578',
  like: '#3DD0A9',
  gold: '#F6B73C',

  onPrimary: '#FFFFFF',
  white: '#FFFFFF',
  black: '#000000',
};
