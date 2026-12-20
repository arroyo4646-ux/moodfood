/**
 * Contratos de dominio compartidos por todo el proyecto.
 * Cambiar algo aquí afecta a todos los módulos: no editar sin coordinación.
 */

export type MealType = 'desayuno' | 'comida' | 'merienda' | 'cena';

export type MoodId =
  | 'cansado'
  | 'feliz'
  | 'estresado'
  | 'hambriento'
  | 'aventurero'
  | 'ligero'
  | 'triste'
  | 'celebracion';

export type DietId = 'ninguna' | 'vegetariano' | 'vegano' | 'sin_gluten' | 'sin_lactosa';

export type BudgetId = 'barato' | 'medio' | 'caro';

export type DeliveryAppId = 'glovo';

export interface MealTypeMeta {
  id: MealType;
  label: string;
}

export interface Mood {
  id: MoodId;
  label: string;
}

export interface Diet {
  id: DietId;
  label: string;
}

export interface BudgetMeta {
  id: BudgetId;
  label: string;
  /** "$", "$$" o "$$$". */
  symbol: string;
}

export interface DeliveryApp {
  id: DeliveryAppId;
  name: string;
  /** Color de marca para el monograma. */
  color: string;
}

/** Restaurante concreto de Madrid con su tienda real en Glovo. */
export interface Restaurant {
  /** ID estable, p. ej. "telepizza-madrid". */
  id: string;
  name: string;
  /** Slug de la tienda en Glovo. */
  slug: string;
  address: string;
  /** Coordenadas reales de la tienda para calcular distancia al usuario. */
  latitude: number;
  longitude: number;
  /** Deep link a la tienda de Glovo para pedir en ese restaurante. */
  url: string;
}

export interface Dish {
  /** ID estable, p. ej. "telepizza-pepe-pepperoni". */
  id: string;
  name: string;
  description: string;
  /** Palabras para búsqueda y tags. */
  keywords: string[];
  mealTypes: MealType[];
  moods: MoodId[];
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  lactoseFree: boolean;
  budget: BudgetId;
  /** Precio real del plato en Glovo (EUR). */
  price: number;
  /** Restaurante concreto que vende este plato. */
  restaurantId: string;
}

export interface Recommendation {
  dish: Dish;
  /** Por qué se recomienda, p. ej. "Estás cansado → algo reconfortante y rápido". */
  reason: string;
  /** Coincidencia 0-100. */
  score: number;
}

/** Entrada del motor de recomendación (lo que el usuario marca en el check-in). */
export interface MatchInput {
  mealType: MealType;
  mood: MoodId;
  budget: BudgetId;
  diets: DietId[];
}
