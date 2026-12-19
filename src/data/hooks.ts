import { useCallback, useMemo, useState } from 'react';

import { recommend } from '@/domain/match';
import type { Dish, MatchInput, Recommendation } from '@/domain/types';
import { useFavoritesStore } from '@/store/favoritesStore';

import { DISHES } from './catalog';

/** Busca un plato del catálogo por id. */
export function getDish(id: string): Dish | undefined {
  return DISHES.find((d) => d.id === id);
}

/**
 * Recomendación para un check-in dado. `reroll` cambia la semilla (variedad)
 * sin tocar los favoritos. Excluye los platos ya guardados.
 */
export function useRecommendation(input: MatchInput): { recommendation: Recommendation | null; reroll: () => void } {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const saved = useFavoritesStore((s) => s.saved);

  const recommendation = useMemo(() => recommend(DISHES, input, saved, seed), [input, saved, seed]);
  const reroll = useCallback(() => setSeed(Math.floor(Math.random() * 1e9)), []);

  return { recommendation, reroll };
}
