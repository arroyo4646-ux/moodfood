import { useCallback, useMemo, useState } from 'react';

import { recommend } from '@/domain/match';
import type { Dish, MatchInput, Recommendation, Restaurant } from '@/domain/types';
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

/**
 * Recomendación para un check-in dado. `reroll` cambia la semilla (variedad)
 * sin tocar los favoritos. Excluye los platos ya guardados y los `excludeIds`
 * que indique la pantalla (p. ej. el plato que se está mostrando, para que
 * "Otra" no repita).
 */
export function useRecommendation(
  input: MatchInput,
  excludeIds: string[] = EMPTY,
): { recommendation: Recommendation | null; reroll: () => void } {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const saved = useFavoritesStore((s) => s.saved);

  const recommendation = useMemo(
    () => recommend(DISHES, input, [...saved, ...excludeIds], seed),
    [input, saved, excludeIds, seed],
  );
  const reroll = useCallback(() => setSeed(Math.floor(Math.random() * 1e9)), []);

  return { recommendation, reroll };
}
