import type { IconName } from '@/components/ui/Icon';
import type { MealType, MoodId } from '@/domain/types';

/** Icono de línea por tipo de comida. */
export const MEAL_ICONS: Record<MealType, IconName> = {
  desayuno: 'sun',
  comida: 'utensils',
  merienda: 'coffee',
  cena: 'moon',
};

/** Icono de línea por ánimo. */
export const MOOD_ICONS: Record<MoodId, IconName> = {
  cansado: 'batteryLow',
  feliz: 'smile',
  estresado: 'wind',
  hambriento: 'flame',
  aventurero: 'compass',
  ligero: 'leaf',
  triste: 'cloudRain',
  celebracion: 'sparkle',
};

/** Titular de la mano según la comida del día. */
export const MEAL_HOOKS: Record<MealType, { title: string; subtitle: string }> = {
  desayuno: {
    title: 'Un desayuno. Cero dudas.',
    subtitle: 'Tres platos reales de Glovo cerca de ti. Elige uno y pide.',
  },
  comida: {
    title: 'Una comida. Cero dudas.',
    subtitle: 'Tres platos reales de Glovo cerca de ti. Elige uno y pide.',
  },
  merienda: {
    title: 'Un antojo. Cero dudas.',
    subtitle: 'Tres platos reales de Glovo cerca de ti. Elige uno y pide.',
  },
  cena: {
    title: 'Una cena. Cero dudas.',
    subtitle: 'Tres platos reales de Glovo cerca de ti. Elige uno y pide.',
  },
};

/** Hora local en formato HH:MM. */
export function formatClock(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
