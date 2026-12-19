import type { BudgetMeta, DeliveryApp, Diet, MealTypeMeta, Mood } from './types';

export const MEAL_TYPES: MealTypeMeta[] = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'comida', label: 'Comida' },
  { id: 'merienda', label: 'Merienda' },
  { id: 'cena', label: 'Cena' },
];

export const MOODS: Mood[] = [
  { id: 'cansado', label: 'Cansado' },
  { id: 'feliz', label: 'Feliz' },
  { id: 'estresado', label: 'Estresado' },
  { id: 'hambriento', label: 'Hambriento' },
  { id: 'aventurero', label: 'Aventurero' },
  { id: 'ligero', label: 'Ligero' },
  { id: 'triste', label: 'Triste' },
  { id: 'celebracion', label: 'Celebrando' },
];

export const DIETS: Diet[] = [
  { id: 'ninguna', label: 'Sin restricciones' },
  { id: 'vegetariano', label: 'Vegetariano' },
  { id: 'vegano', label: 'Vegano' },
  { id: 'sin_gluten', label: 'Sin gluten' },
  { id: 'sin_lactosa', label: 'Sin lactosa' },
];

export const BUDGETS: BudgetMeta[] = [
  { id: 'barato', label: 'Económico', symbol: '$' },
  { id: 'medio', label: 'Normal', symbol: '$$' },
  { id: 'caro', label: 'Capricho', symbol: '$$$' },
];

export const GLOVO_YELLOW = '#FFC244';

export const DELIVERY_APPS: DeliveryApp[] = [
  { id: 'glovo', name: 'Glovo', color: GLOVO_YELLOW },
];

/** Presupuesto derivado del precio real del plato (EUR). */
export function budgetForPrice(price: number): BudgetMeta['id'] {
  return price <= 9 ? 'barato' : price <= 16 ? 'medio' : 'caro';
}

/** Formato de precio en euros: 18,95 €. */
export function formatPrice(price: number): string {
  return `${price.toFixed(2).replace('.', ',')} €`;
}
