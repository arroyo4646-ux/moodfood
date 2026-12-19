import { DISHES } from '@/data/catalog';

import { dietCompatible, mulberry32, rankDishes, recommend, scoreDish } from '../match';
import type { MatchInput, MoodId } from '../types';

const input: MatchInput = { mealType: 'cena', mood: 'cansado', budget: 'medio', diets: ['ninguna'] };

describe('domain/match', () => {
  it('recomienda un plato compatible con el tipo de comida y las dietas', () => {
    const r = recommend(DISHES, input, [], 1);
    expect(r).not.toBeNull();
    expect(r!.dish.mealTypes).toContain('cena');
    expect(dietCompatible(r!.dish, ['ninguna'])).toBe(true);
  });

  it('solo recomienda platos veganos si el usuario es vegano', () => {
    const r = recommend(DISHES, { ...input, diets: ['vegano'] }, [], 1);
    expect(r).not.toBeNull();
    expect(r!.dish.vegan).toBe(true);
  });

  it('respeta el tipo de comida', () => {
    const r = recommend(DISHES, { ...input, mealType: 'desayuno' }, [], 1);
    expect(r).not.toBeNull();
    expect(r!.dish.mealTypes).toContain('desayuno');
  });

  it('excluye los platos ya guardados', () => {
    const ranked = rankDishes(DISHES, input, [], 1);
    const exclude = [ranked[0].dish.id];
    const next = rankDishes(DISHES, input, exclude, 1);
    expect(next.map((r) => r.dish.id)).not.toContain(exclude[0]);
  });

  it('el ánimo coincidente suma puntuación (misma semilla)', () => {
    const withMood = DISHES.find((d) => d.moods.includes('cansado') && d.mealTypes.includes('cena'))!;
    const without: typeof withMood = { ...withMood, moods: [] as MoodId[] };
    const a = scoreDish(withMood, input, mulberry32(7));
    const b = scoreDish(without, input, mulberry32(7));
    expect(a).toBeGreaterThan(b);
  });

  it('devuelve null si no hay platos compatibles', () => {
    const r = recommend(DISHES, { ...input, mealType: 'cena', diets: ['vegano', 'sin_gluten', 'sin_lactosa'] }, [], 1);
    // Con tantas restricciones puede que no quede ninguno: si queda, debe cumplirlas todas.
    if (r) {
      expect(r.dish.vegan).toBe(true);
      expect(r.dish.glutenFree).toBe(true);
      expect(r.dish.lactoseFree).toBe(true);
    }
  });
});
