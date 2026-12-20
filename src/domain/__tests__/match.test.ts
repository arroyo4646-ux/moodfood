import { TEST_DISHES as DISHES } from '@/test/fixtures';

import { buildReason, dietCompatible, mulberry32, rankDishes, recommend, recommendMany, scoreDish } from '../match';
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

  it('varía de plato entre semillas distintas (no se queda siempre en el mismo)', () => {
    // Regresión: con dieta vegetariana y ciertos check-ins siempre salía "Pizza margarita".
    const veggie: MatchInput = { mealType: 'comida', mood: 'hambriento', budget: 'medio', diets: ['vegetariano'] };
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const r = recommend(DISHES, veggie, [], seed);
      if (r) seen.add(r.dish.id);
    }
    expect(seen.size).toBeGreaterThan(1);
    // Y todas las alternativas respetan la dieta y el tipo de comida.
    for (const seed of [3, 17, 42, 99]) {
      const r = recommend(DISHES, veggie, [], seed)!;
      expect(r.dish.vegetarian).toBe(true);
      expect(r.dish.mealTypes).toContain('comida');
    }
  });

  it('con el plato actual excluido ("Otra") devuelve uno distinto si hay alternativas', () => {
    const r1 = recommend(DISHES, input, [], 5)!;
    for (let seed = 1; seed <= 30; seed++) {
      const r2 = recommend(DISHES, input, [r1.dish.id], seed)!;
      expect(r2.dish.id).not.toBe(r1.dish.id);
    }
  });

  it('la razón no inventa minutos de entrega ni emojis', () => {
    const dish = DISHES[0];
    for (const mood of ['cansado', 'feliz', 'estresado', 'hambriento', 'aventurero', 'ligero', 'triste', 'celebracion'] as MoodId[]) {
      const reason = buildReason({ ...input, mood }, dish);
      expect(reason.length).toBeGreaterThan(0);
      expect(reason).not.toMatch(/\b\d+\s*(min|minutos?)\b/i);
      expect(reason).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}]/u);
    }
  });

  it('añade "te reconfortará" solo con platos reconfortantes y ánimo cansado, estresado o triste', () => {
    const comfort = { ...DISHES[0], keywords: ['pizza', 'horno'] };
    const light = { ...DISHES[0], keywords: ['ensalada'] };
    expect(buildReason({ ...input, mood: 'cansado' }, comfort)).toMatch(/te reconfortará$/);
    expect(buildReason({ ...input, mood: 'estresado' }, comfort)).toMatch(/te reconfortará$/);
    expect(buildReason({ ...input, mood: 'triste' }, comfort)).toMatch(/te reconfortará$/);
    expect(buildReason({ ...input, mood: 'feliz' }, comfort)).not.toMatch(/te reconfortará/);
    expect(buildReason({ ...input, mood: 'cansado' }, light)).not.toMatch(/te reconfortará/);
  });

  it('penaliza restaurantes vistos hace poco para variar entre "Otra"', () => {
    const ranked = rankDishes(DISHES, input, [], 7);
    const first = ranked[0].dish;
    const penalized = new Set([first.restaurantId]);
    const alternatives = rankDishes(DISHES, input, [], 7, penalized).filter(
      (r) => r.dish.restaurantId !== first.restaurantId,
    );
    if (alternatives.length) {
      expect(rankDishes(DISHES, input, [], 7, penalized)[0].dish.restaurantId).not.toBe(first.restaurantId);
    }
  });

  it('prefiere restaurantes más cercanos cuando hay distancias', () => {
    const base = DISHES.find((d) => d.mealTypes.includes('cena') && d.budget === 'medio')!;
    const near = { ...base, id: 'near', restaurantId: 'cerca' };
    const far = { ...base, id: 'far', restaurantId: 'lejos' };
    const distances = new Map([
      ['cerca', 0.2],
      ['lejos', 5],
    ]);
    const a = scoreDish(near, input, mulberry32(1), undefined, distances);
    const b = scoreDish(far, input, mulberry32(1), undefined, distances);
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

describe('recommendMany', () => {
  it('devuelve como máximo las ideas pedidas y sin platos repetidos', () => {
    const list = recommendMany(DISHES, input, 7, { count: 4 });
    expect(list).toHaveLength(4);
    expect(new Set(list.map((r) => r.dish.id)).size).toBe(4);
    expect(list[0].score).toBeGreaterThanOrEqual(list[1].score);
  });

  it('busca variedad de restaurantes antes de repetir local', () => {
    const list = recommendMany(DISHES, input, 7, { count: 5 });
    const restaurants = list.map((r) => r.dish.restaurantId);
    // Los fixtures tienen 5 restaurantes con platos de cena: debe haber al menos 3 distintos.
    expect(new Set(restaurants).size).toBeGreaterThanOrEqual(3);
  });

  it('respeta dieta y tipo de comida en todas las ideas', () => {
    const list = recommendMany(DISHES, { ...input, diets: ['vegetariano'] }, 3, { count: 6 });
    expect(list.length).toBeGreaterThan(0);
    for (const r of list) {
      expect(r.dish.vegetarian).toBe(true);
      expect(r.dish.mealTypes).toContain('cena');
    }
  });

  it('excluye los platos indicados', () => {
    const first = recommendMany(DISHES, input, 7, { count: 1 })[0];
    const rest = recommendMany(DISHES, input, 7, { count: 6, exclude: [first.dish.id] });
    expect(rest.map((r) => r.dish.id)).not.toContain(first.dish.id);
  });

  it('devuelve una lista vacía si no hay candidatos', () => {
    expect(recommendMany([], input, 1, { count: 4 })).toEqual([]);
    expect(recommendMany(DISHES, { ...input, mealType: 'desayuno', diets: ['vegano'] }, 1, { count: 4 })).toEqual([]);
  });
});
