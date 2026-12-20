import { useCallback, useMemo, useState } from 'react';

import { NEARBY_RADIUS_KM, distanceToStore, restaurantIdsWithinRadius, type Coords } from '@/domain/geo';
import { recommend } from '@/domain/match';
import type { Dish, MatchInput, Recommendation, Restaurant } from '@/domain/types';
import type { StoreAvailability } from '@/features/glovo/client';
import { useFavoritesStore } from '@/store/favoritesStore';

import { DISHES, RESTAURANTS } from './catalog';

/** Busca un plato del catálogo por id. */
export function getDish(id: string): Dish | undefined {
  return DISHES.find((d) => d.id === id);
}

/** Busca un restaurante del catálogo por id. */
export function getRestaurant(id: string): Restaurant | undefined {
  return RESTAURANTS.find((r) => r.id === id);
}

const EMPTY: string[] = [];

/** Contexto que reduce el catálogo a lo que el usuario puede pedir de verdad. */
export interface RecommendationContext {
  /** Ubicación actual (si está disponible). */
  location?: Coords | null;
  /** Estado abierto/reparte por slug de tienda (null = sin datos frescos). */
  availability?: Map<string, StoreAvailability | null> | null;
  /** Restaurantes vistos hace poco, para favorecer variedad en "Otra". */
  recentRestaurantIds?: readonly string[];
}

/** Filtra el catálogo por cercanía y disponibilidad, sin tocar dietas/comida. */
export function filterDishesByContext(
  dishes: Dish[],
  restaurants: Restaurant[],
  context: RecommendationContext,
): Dish[] {
  let allowed: Set<string> | null = null;

  // 1) Cercanía: solo tiendas dentro del radio (si hay alguna; si no, todo).
  if (context.location) {
    const nearby = restaurantIdsWithinRadius(restaurants, context.location, NEARBY_RADIUS_KM);
    if (nearby) allowed = new Set(nearby);
  }

  // 2) Disponibilidad: quitamos tiendas que SABEMOS cerradas o sin reparto.
  if (context.availability) {
    for (const r of restaurants) {
      const a = context.availability.get(r.slug);
      if (a && (a.open === false || a.deliveryNotAvailable)) {
        if (allowed) allowed.delete(r.id);
        else {
          // Sin filtro de distancia, partimos de todas y quitamos las no disponibles.
          allowed = new Set(restaurants.map((x) => x.id));
          allowed.delete(r.id);
        }
      }
    }
  }

  if (!allowed) return dishes;
  const filtered = dishes.filter((d) => allowed!.has(d.restaurantId));
  // Si el filtro lo deja vacío (zona sin nada abierto cerca), no rompemos la app.
  return filtered.length ? filtered : dishes;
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

  const recommendation = useMemo(() => {
    const candidates = filterDishesByContext(DISHES, RESTAURANTS, context);
    const penalized = new Set(context.recentRestaurantIds ?? []);
    const distances = context.location
      ? new Map(RESTAURANTS.map((r) => [r.id, distanceToStore(context.location!, r)]))
      : undefined;
    return recommend(candidates, input, [...saved, ...excludeIds], seed, penalized, distances);
  }, [input, saved, excludeIds, seed, context.location, context.availability, context.recentRestaurantIds]);
  const reroll = useCallback(() => setSeed(Math.floor(Math.random() * 1e9)), []);

  return { recommendation, reroll };
}
