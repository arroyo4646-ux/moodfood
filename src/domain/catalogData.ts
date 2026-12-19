import type { BudgetMeta, DeliveryApp, Diet, MealTypeMeta, Mood } from './types';

export const MEAL_TYPES: MealTypeMeta[] = [
  { id: 'desayuno', label: 'Desayuno', emoji: '🌅' },
  { id: 'comida', label: 'Comida', emoji: '🍽️' },
  { id: 'merienda', label: 'Merienda', emoji: '☕' },
  { id: 'cena', label: 'Cena', emoji: '🌙' },
];

export const MOODS: Mood[] = [
  { id: 'cansado', label: 'Cansado', emoji: '😴' },
  { id: 'feliz', label: 'Feliz', emoji: '😄' },
  { id: 'estresado', label: 'Estresado', emoji: '😮‍💨' },
  { id: 'hambriento', label: 'Hambriento', emoji: '🤤' },
  { id: 'aventurero', label: 'Aventurero', emoji: '🤠' },
  { id: 'ligero', label: 'Ligero', emoji: '🌱' },
  { id: 'triste', label: 'Triste', emoji: '😢' },
  { id: 'celebracion', label: 'Celebrando', emoji: '🎉' },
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

export const DELIVERY_APPS: DeliveryApp[] = [
  { id: 'justeat', name: 'Just Eat', color: '#FF8000' },
  { id: 'ubereats', name: 'Uber Eats', color: '#06C167' },
  { id: 'glovo', name: 'Glovo', color: '#FFC244' },
];
