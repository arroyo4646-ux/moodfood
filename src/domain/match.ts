import type { Dish, MatchInput, MoodId, Recommendation } from './types';

/**
 * Motor de recomendación de Moodfood (lógica pura, sin dependencias de UI).
 * Dado el check-in (tipo de comida + ánimo + presupuesto + dietas), puntúa cada plato
 * y devuelve el que mejor encaja, con una razón legible.
 */

/** PRNG determinista (mulberry32) para que "sorpréndeme" varíe sin perder reproducibilidad. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** ¿El plato respeta las restricciones dietéticas del usuario? */
export function dietCompatible(dish: Dish, diets: MatchInput['diets']): boolean {
  if (diets.includes('vegano') && !dish.vegan) return false;
  if (diets.includes('vegetariano') && !dish.vegetarian) return false;
  if (diets.includes('sin_gluten') && !dish.glutenFree) return false;
  if (diets.includes('sin_lactosa') && !dish.lactoseFree) return false;
  return true;
}

/** Ajuste de presupuesto: 0 = exacto, -1/-2 = se pasa (más caro que lo pedido). */
function budgetPenalty(dish: Dish, budget: MatchInput['budget']): number {
  const order: MatchInput['budget'][] = ['barato', 'medio', 'caro'];
  const diff = order.indexOf(dish.budget) - order.indexOf(budget);
  // Pedir algo más caro de lo marcado penaliza; más barato no penaliza.
  return diff > 0 ? -diff : 0;
}

/** Puntuación 0-100 de un plato frente al check-in del usuario. */
export function scoreDish(
  dish: Dish,
  input: MatchInput,
  rng: () => number,
  penalizedRestaurantIds?: ReadonlySet<string>,
  distances?: ReadonlyMap<string, number>,
): number {
  if (!dietCompatible(dish, input.diets)) return -1;
  if (!dish.mealTypes.includes(input.mealType)) return -1;

  let score = 50;

  // Ánimo: +20 si el plato está etiquetado con el ánimo actual.
  if (dish.moods.includes(input.mood)) score += 20;

  // Presupuesto: +10 exacto, penaliza si se pasa.
  score += budgetPenalty(dish, input.budget) * 10 + (dish.budget === input.budget ? 10 : 0);

  // Cercanía: cuanto más lejos, menos puntúa (la distancia es lo que más pesa).
  if (distances) {
    const km = distances.get(dish.restaurantId);
    if (km != null) score -= Math.round(km * 6);
  }

  // Con poca energía suma lo reconfortante, caliente o de calle (sin tiempos inventados).
  if (input.mood === 'cansado' || input.mood === 'estresado') {
    if (dish.keywords.some((k) => ['reconfortante', 'caliente', 'callejero', 'horno'].includes(k))) score += 8;
  }

  // Ligero: premia platos sanos.
  if (input.mood === 'ligero') {
    if (dish.keywords.some((k) => ['saludable', 'ligero', 'ensalada'].includes(k))) score += 8;
  }

  // Hamburguesa/Hambre: premia lo contundente.
  if (input.mood === 'hambriento') {
    if (dish.keywords.some((k) => ['carne', 'hamburguesa', 'pizza'].includes(k))) score += 6;
  }

  // Diversidad: penaliza restaurantes vistos hace poco para que "Otra" explore.
  if (penalizedRestaurantIds?.has(dish.restaurantId)) score -= 20;

  // Azar controlado (±6) para variedad sin perder relevancia.
  score += (rng() - 0.5) * 12;

  return Math.max(0, Math.min(100, Math.round(score)));
}

const MOOD_REASON: Record<MoodId, string> = {
  cansado: 'Estás cansado, así que toca algo sin esfuerzo',
  feliz: 'Estás de buen humor, algo rico para acompañar',
  estresado: 'Estás estresado, algo que te quite el mal rollo',
  hambriento: 'Tienes hambre de verdad, va contundente',
  aventurero: 'Estás con ganas de probar algo nuevo',
  ligero: 'Te apetece algo ligero y que no pese',
  triste: 'Un día regular pide algo reconfortante',
  celebracion: 'Hay algo que celebrar, toca darse un gusto',
};

/** Genera la razón legible del porqué se recomienda el plato. */
export function buildReason(input: MatchInput, dish: Dish): string {
  const mood = MOOD_REASON[input.mood];
  const comfort = dish.keywords.some((k) => ['reconfortante', 'caliente', 'callejero', 'horno'].includes(k));
  const extra = comfort && (input.mood === 'cansado' || input.mood === 'estresado' || input.mood === 'triste')
    ? ' y te reconfortará'
    : '';
  return `${mood}${extra}`;
}

/** Lista de candidatos ordenados por puntuación (excluye los `exclude` y los incompatibles). */
export function rankDishes(
  dishes: Dish[],
  input: MatchInput,
  exclude: string[],
  seed: number,
  penalizedRestaurantIds?: ReadonlySet<string>,
  distances?: ReadonlyMap<string, number>,
): { dish: Dish; score: number }[] {
  const rng = mulberry32(seed);
  const ranked = dishes
    .filter((d) => !exclude.includes(d.id))
    .map((dish) => ({ dish, score: scoreDish(dish, input, rng, penalizedRestaurantIds, distances) }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score);
  return ranked;
}

/**
 * Elige un plato de la lista ya ordenada con peso exponencial según su puntuación:
 * el mejor candidato sale mucho más a menudo, pero los buenos alternativos también
 * tienen opciones reales (así "Otra" no se queda siempre en el mismo plato).
 */
const PICK_TEMPERATURE = 9;

/** Devuelve la mejor recomendación para el check-in, o null si no hay platos compatibles. */
export function recommend(
  dishes: Dish[],
  input: MatchInput,
  exclude: string[],
  seed: number,
  penalizedRestaurantIds?: ReadonlySet<string>,
  distances?: ReadonlyMap<string, number>,
): Recommendation | null {
  const ranked = rankDishes(dishes, input, exclude, seed, penalizedRestaurantIds, distances);
  const top = ranked[0];
  if (!top) return null;

  // Segunda tirada de azar, independiente de la del scoring, para muestrear la terna.
  const rng = mulberry32((seed ^ 0x5f3759df) >>> 0);
  const weights = ranked.map((r) => Math.exp((r.score - top.score) / PICK_TEMPERATURE));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let ticket = rng() * total;
  let chosen = ranked[ranked.length - 1];
  for (let i = 0; i < ranked.length; i++) {
    ticket -= weights[i];
    if (ticket <= 0) {
      chosen = ranked[i];
      break;
    }
  }

  return { dish: chosen.dish, score: chosen.score, reason: buildReason(input, chosen.dish) };
}

export interface RecommendManyOptions {
  /** Número máximo de recomendaciones a devolver (por defecto 6). */
  count?: number;
  /** IDs de platos a excluir. */
  exclude?: string[];
  /** Restaurantes a penalizar (se usa para variedad, p. ej. los ya vistos). */
  penalizedRestaurantIds?: ReadonlySet<string>;
  /** Distancia (km) por restaurante para priorizar lo más cercano. */
  distances?: ReadonlyMap<string, number>;
}

/**
 * Shortlist de recomendaciones reales para un check-in, ordenada de mejor a peor.
 * - La primera es el plato con mayor puntuación.
 * - El resto busca variedad: primero un plato por restaurante distinto y, si no
 *   hay suficientes locales, completa con los siguientes mejores del ranking.
 * - Sustituye al antiguo botón "Otra": la UI enseña estas alternativas a la vez.
 */
export function recommendMany(
  dishes: Dish[],
  input: MatchInput,
  seed: number,
  options: RecommendManyOptions = {},
): Recommendation[] {
  const count = Math.max(0, options.count ?? 6);
  if (count === 0) return [];
  const ranked = rankDishes(
    dishes,
    input,
    options.exclude ?? [],
    seed,
    options.penalizedRestaurantIds,
    options.distances,
  );
  if (ranked.length === 0) return [];

  const picked: Recommendation[] = [];
  const usedDishes = new Set<string>();
  const usedRestaurants = new Set<string>();
  const pick = (entry: { dish: Dish; score: number }) => {
    usedDishes.add(entry.dish.id);
    usedRestaurants.add(entry.dish.restaurantId);
    picked.push({ dish: entry.dish, score: entry.score, reason: buildReason(input, entry.dish) });
  };

  // 1) Un plato por restaurante, empezando por el de mayor puntuación.
  for (const entry of ranked) {
    if (picked.length >= count) break;
    if (usedRestaurants.has(entry.dish.restaurantId)) continue;
    pick(entry);
  }

  // 2) Si faltan ideas (pocos locales cerca), completa con los siguientes mejores platos.
  if (picked.length < count) {
    for (const entry of ranked) {
      if (picked.length >= count) break;
      if (usedDishes.has(entry.dish.id)) continue;
      pick(entry);
    }
  }

  return picked;
}
