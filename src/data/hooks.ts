import { useCallback, useMemo, useState } from 'react';

import { NEARBY_RADIUS_KM, distanceToStore, restaurantIdsWithinRadius, type Coords } from '@/domain/geo';
import { recommend } from '@/domain/match';
import type { Dish, MatchInput, Recommendation, Restaurant } from '@/domain/types';
import { useCatalogStore } from '@/store/catalogStore';
import { useFavoritesStore } from '@/store/favoritesStore';

/** Busca un plato del catálogo cargado por id. */
export function getDish(id: string): Dish | undefined {
  return useCatalogStore.getState().dishes.find((d) => d.id === id);
}

/** Busca un restaurante del catálogo cargado por id. */
export function getRestaurant(id: string): Restaurant | undefined {
  return useCatalogStore.getState().stores.find((r) => r.id === id);
}

const EMPTY: string[] = [];

/** Contexto que reduce el catálogo a lo que el usuario puede pedir de verdad. */
export interface RecommendationContext {
  /** Ubicación actual (si está disponible). */
  location?: Coords | null;
  /** Restaurantes vistos hace poco, para favorecer variedad en "Otra". */
  recentRestaurantIds?: readonly string[];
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

/**
 * Recomendación para un check-in dado. `reroll` cambia la semilla (variedad)
 * sin tocar los favoritos. Excluye los platos ya guardados y los `excludeIds`
 * que indique la pantalla (p. ej. el plato que se está mostrando, para que
 * "Otra" no repita), y reduce el catálogo al contexto (cercanía + disponibilidad).
 */
export function useRecommendation(
  input: MatchInput,
  excludeIds: string[] = EMPTY,
  context: RecommendationContext = {},
): { recommendation: Recommendation | null; reroll: () => void } {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const saved = useFavoritesStore((s) => s.saved);
  const dishes = useCatalogStore((s) => s.dishes);
  const restaurants = useCatalogStore((s) => s.stores);
  const latitude = context.location?.latitude ?? null;
  const longitude = context.location?.longitude ?? null;
  const recentRestaurantIds = context.recentRestaurantIds;
  const radiusKm = context.radiusKm;

  const recommendation = useMemo(() => {
    const location = latitude != null && longitude != null ? { latitude, longitude } : null;
    const candidates = filterDishesByContext(dishes, restaurants, { location, radiusKm });
    const penalized = new Set(recentRestaurantIds ?? []);
    const distances = location
      ? new Map(restaurants.map((r) => [r.id, distanceToStore(location, r)]))
      : undefined;
    return recommend(candidates, input, [...saved, ...excludeIds], seed, penalized, distances);
  }, [dishes, restaurants, input, saved, excludeIds, seed, latitude, longitude, recentRestaurantIds, radiusKm]);
  const reroll = useCallback(() => setSeed(Math.floor(Math.random() * 1e9)), []);

  return { recommendation, reroll };
}
