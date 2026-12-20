import {
  BUDGETS,
  budgetForPrice,
  DELIVERY_APPS,
  DIETS,
  formatPrice,
  GLOVO_YELLOW,
  MEAL_TYPES,
  MOODS,
} from '@/domain/catalogData';
import { GLOVO_LOGO } from '@/media/images';

describe('datos de dominio y marca', () => {
  it('solo Glovo está activo como app de delivery, con su amarillo de marca', () => {
    expect(DELIVERY_APPS).toEqual([{ id: 'glovo', name: 'Glovo', color: '#FFC244' }]);
    expect(GLOVO_YELLOW).toBe('#FFC244');
  });

  it('el logo oficial de Glovo sigue siendo un asset local', () => {
    expect(GLOVO_LOGO).toBeTruthy();
  });

  it('cubre los tipos de comida, ánimos, dietas y presupuestos', () => {
    expect(MEAL_TYPES.map((m) => m.id)).toEqual(['desayuno', 'comida', 'merienda', 'cena']);
    expect(MOODS).toHaveLength(8);
    expect(DIETS.map((d) => d.id)).toEqual(['ninguna', 'vegetariano', 'vegano', 'sin_gluten', 'sin_lactosa']);
    expect(BUDGETS.map((b) => b.id)).toEqual(['barato', 'medio', 'caro']);
  });

  it('el dominio no usa campos inventados de minutos ni emojis', () => {
    for (const mood of MOODS) {
      expect(mood).not.toHaveProperty('emoji');
      expect(mood).not.toHaveProperty('minutes');
    }
    for (const meal of MEAL_TYPES) {
      expect(meal).not.toHaveProperty('emoji');
      expect(meal).not.toHaveProperty('minutes');
    }
  });

  it('deriva el presupuesto del precio real', () => {
    expect(budgetForPrice(9)).toBe('barato');
    expect(budgetForPrice(9.01)).toBe('medio');
    expect(budgetForPrice(16)).toBe('medio');
    expect(budgetForPrice(16.01)).toBe('caro');
  });

  it('formatea precios en euros con coma decimal', () => {
    expect(formatPrice(18.95)).toBe('18,95 €');
    expect(formatPrice(9)).toBe('9,00 €');
  });
});
