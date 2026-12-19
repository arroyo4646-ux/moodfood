/// <reference types="jest" />
import { TAB_BAR_BOTTOM_GAP, TAB_BAR_HEIGHT, TAB_BAR_MIN_BOTTOM, tabBarClearance } from '../tabBarInset';

describe('tabBarClearance', () => {
  it('reserva como mínimo la altura de la barra + separación inferior + margen', () => {
    expect(tabBarClearance(0)).toBe(TAB_BAR_HEIGHT + TAB_BAR_MIN_BOTTOM + TAB_BAR_BOTTOM_GAP);
  });

  it('usa el safe-area inferior cuando es mayor que el mínimo (iPhone con home indicator)', () => {
    expect(tabBarClearance(34)).toBe(TAB_BAR_HEIGHT + 34 + TAB_BAR_BOTTOM_GAP);
  });

  it('deja el contenido por encima del borde superior de la barra flotante', () => {
    for (const inset of [0, 10, 21, 34]) {
      const barTop = Math.max(inset, TAB_BAR_MIN_BOTTOM) + TAB_BAR_BOTTOM_GAP + TAB_BAR_HEIGHT;
      // useTabBarClearance añade spacing.xl (24) de margen extra
      expect(tabBarClearance(inset) + 24).toBeGreaterThan(barTop);
    }
  });
});
