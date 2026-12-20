import type { MealType } from '@/domain/types';

/** Saludo en español según la hora local (0–23). */
export function greetingForHour(hour: number): string {
  if (hour >= 6 && hour < 12) return 'Buenos días';
  if (hour >= 12 && hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

/** Saludo según la hora de un instante dado (por defecto, ahora). */
export function greetingNow(now: Date = new Date()): string {
  return greetingForHour(now.getHours());
}

/**
 * Comida que toca según la hora local: la app acierta sin preguntar.
 * 05–10 desayuno · 11–15 comida · 16–19 merienda · 20–04 cena.
 */
export function mealForHour(hour: number): MealType {
  if (hour >= 5 && hour < 11) return 'desayuno';
  if (hour >= 11 && hour < 16) return 'comida';
  if (hour >= 16 && hour < 20) return 'merienda';
  return 'cena';
}

/** Comida que toca ahora mismo. */
export function mealNow(now: Date = new Date()): MealType {
  return mealForHour(now.getHours());
}
