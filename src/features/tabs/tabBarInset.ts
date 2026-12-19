import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/theme';

/** Altura de la píldora de la barra de pestañas (la misma que usa FloatingTabBar). */
export const TAB_BAR_HEIGHT = 72;
/** Separación mínima de la barra con el borde inferior cuando no hay safe-area. */
export const TAB_BAR_MIN_BOTTOM = 12;
/** Margen extra bajo la barra. */
export const TAB_BAR_BOTTOM_GAP = 4;

/** Altura que ocupa la barra flotante medida desde el borde inferior de la pantalla. */
export function tabBarClearance(insetBottom: number) {
  return TAB_BAR_HEIGHT + Math.max(insetBottom, TAB_BAR_MIN_BOTTOM) + TAB_BAR_BOTTOM_GAP;
}

/**
 * Espacio inferior que debe reservar el contenido con scroll de una pestaña
 * para que la barra flotante no tape el último elemento (botones, tarjetas…).
 */
export function useTabBarClearance(extra: number = spacing.xl) {
  const insets = useSafeAreaInsets();
  return tabBarClearance(insets.bottom) + extra;
}
