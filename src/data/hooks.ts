import { useCallback, useMemo, useState } from 'react';

import { NEARBY_RADIUS_KM, distanceToStore, restaurantIdsWithinRadius, type Coords } from '@/domain/geo';
import { recommendMany } from '@/domain/match';
import type { Dish, MatchInput, Recommendation, Restaurant } from '@/domain/types';
import { useCatalogStore } from '@/store/catalogStore';

/** Busca un plato del catálogo cargado por id. */
export function getDish(id: string): Dish | undefined {
  return useCatalogStore.getState().dishes.find((d) => d.id === id);
}

/** Busca un restaurante del catálogo cargado por id. */
export function getRestaurant(id: string): Restaurant | undefined {
  return useCatalogStore.getState().stores.find((r) => r.id === id);
}

/** Contexto que reduce el catálogo a lo que el usuario puede pedir de verdad. */
export interface RecommendationContext {
  /** Ubicación actual (si está disponible). */
  location?: Coords | null;
  /** Radio máximo de búsqueda; por defecto 5 km. */
  radiusKm?: number;
}

/**
 * Filtra el catálogo por cercanía y disponibilidad, sin tocar dietas/comida.
 * - Nunca cae a tiendas lejanas: si no hay ninguna dentro del radio, devuelve [].
 * - Descarta tiendas sin reparto disponible.
 * - Si hay locales abiertos, solo deja esos; si todos están cerrados (madrugada),
 *   mantiene su carta para que la UI la muestre con el aviso de cerrado.
 */
export function filterDishesByContext(
  dishes: Dish[],
  restaurants: Restaurant[],
  context: RecommendationContext,
): Dish[] {
  let pool = restaurants;

  if (context.location) {
    const radius = context.radiusKm ?? NEARBY_RADIUS_KM;
    const nearby = restaurantIdsWithinRadius(restaurants, context.location, radius);
    if (nearby.size === 0) return [];
    pool = restaurants.filter((r) => nearby.has(r.id));
  }

  if (pool.length === 0) return [];

  const withDelivery = pool.filter((r) => !r.deliveryNotAvailable);
  if (withDelivery.length === 0) return [];

  const openStores = withDelivery.filter((r) => r.open !== false);
  const allowed = new Set((openStores.length ? openStores : withDelivery).map((r) => r.id));
  return dishes.filter((d) => allowed.has(d.restaurantId));
}

function randomSeed(): number {
  return Math.floor(Math.random() * 1e9);
}

export interface UseHandResult {
  /** Hasta `size` platos reales, ordenados de mejor a peor encaje. */
  hand: Recommendation[];
  /** Reparte una mano nueva sin repetir los platos ya vistos en esta sesión. */
  deal: () => void;
  /** Vuelve a empezar (p. ej. al cambiar de ánimo o de filtros). */
  reset: () => void;
}

/**
 * "La mano": shortlist acotada de platos para decidir sin un reroll infinito.
 * El primer plato es la mejor apuesta; los demás buscan variedad de restaurante.
 * No hay favoritos: la memoria (platos vistos) es efímera y solo evita repetir.
 */
export function useHand(
  input: MatchInput,
  context: RecommendationContext = {},
  size = 3,
): UseHandResult {
  const [seed, setSeed] = useState(randomSeed);
  const [seen, setSeen] = useState<string[]>([]);
  const dishes = useCatalogStore((s) => s.dishes);
  const restaurants = useCatalogStore((s) => s.stores);
  const latitude = context.location?.latitude ?? null;
  const longitude = context.location?.longitude ?? null;
  const radiusKm = context.radiusKm;

  const hand = useMemo(() => {
    const location = latitude != null && longitude != null ? { latitude, longitude } : null;
    const candidates = filterDishesByContext(dishes, restaurants, { location, radiusKm });
    const distances = location
      ? new Map(restaurants.map((r) => [r.id, distanceToStore(location, r)]))
      : undefined;
    const dealt = recommendMany(candidates, input, seed, { count: size, exclude: seen, distances });
    if (dealt.length === 0 && seen.length > 0) {
      // Se acabaron los platos nuevos para este filtro: vuelve a empezar sin excluir.
      return recommendMany(candidates, input, seed, { count: size, distances });
    }
    return dealt;
  }, [dishes, restaurants, input, seed, seen, size, latitude, longitude, radiusKm]);

  const deal = useCallback(() => {
    setSeen((prev) => {
      const next = new Set(prev);
      for (const r of hand) next.add(r.dish.id);
      return [...next];
    });
    setSeed(randomSeed());
  }, [hand]);

  const reset = useCallback(() => {
    setSeen([]);
    setSeed(randomSeed());
  }, []);

  return { hand, deal, reset };
}
