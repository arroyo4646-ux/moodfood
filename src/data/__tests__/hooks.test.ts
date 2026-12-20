import { renderHook, act } from '@testing-library/react-native';

import type { Dish, MatchInput, Restaurant } from '@/domain/types';
import { TEST_DISHES, TEST_RESTAURANTS } from '@/test/fixtures';
import { useCatalogStore } from '@/store/catalogStore';

import { filterDishesByContext, useHand } from '../hooks';

function makeDish(id: string, restaurantId: string): Dish {
  return {
    id,
    name: id,
    description: '',
    keywords: ['test'],
    mealTypes: ['comida'],
    moods: ['feliz'],
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    lactoseFree: false,
    budget: 'medio',
    price: 10,
    restaurantId,
  };
}

function restaurant(id: string, overrides: Partial<Restaurant> = {}): Restaurant {
  return {
    id,
    name: id,
    slug: id,
    address: `${id}, Madrid`,
    latitude: 40.42,
    longitude: -3.70,
    url: `https://glovoapp.com/es/es/madrid/stores/${id}`,
    open: true,
    ...overrides,
  };
}

const user = { latitude: 40.4168, longitude: -3.7038 };

describe('filterDishesByContext', () => {
  it('sin contexto devuelve los platos de tiendas disponibles', () => {
    const stores = [restaurant('cerca'), restaurant('otra', { latitude: 40.43, longitude: -3.71 })];
    const dishes = [makeDish('a', 'cerca'), makeDish('b', 'otra')];
    expect(filterDishesByContext(dishes, stores, {})).toEqual(dishes);
  });

  it('filtra por cercanía al usuario (radio 5 km)', () => {
    const stores = [restaurant('cerca'), restaurant('lejos', { latitude: 40.60, longitude: -3.70 })];
    const dishes = [makeDish('a', 'cerca'), makeDish('b', 'lejos')];
    const out = filterDishesByContext(dishes, stores, { location: user });
    expect(out.map((d) => d.id)).toEqual(['a']);
  });

  it('sin tiendas dentro del radio devuelve vacío (nunca cae a tiendas lejanas)', () => {
    const stores = [restaurant('lejos', { latitude: 40.60, longitude: -3.70 })];
    const dishes = [makeDish('b', 'lejos')];
    expect(filterDishesByContext(dishes, stores, { location: user })).toEqual([]);
  });

  it('excluye tiendas cerradas o sin reparto si hay alguna abierta cercana', () => {
    const stores = [
      restaurant('cerrada', { open: false }),
      restaurant('sin-reparto', { deliveryNotAvailable: true }),
      restaurant('abierta', { open: true }),
    ];
    const dishes = [makeDish('a', 'cerrada'), makeDish('b', 'sin-reparto'), makeDish('c', 'abierta')];
    const out = filterDishesByContext(dishes, stores, { location: user });
    expect(out.map((d) => d.id)).toEqual(['c']);
  });

  it('si todas las tiendas cercanas están cerradas mantiene su carta (aviso en UI)', () => {
    const stores = [restaurant('cerrada', { open: false })];
    const dishes = [makeDish('a', 'cerrada')];
    const out = filterDishesByContext(dishes, stores, { location: user });
    expect(out.map((d) => d.id)).toEqual(['a']);
  });

  it('ignora tiendas con estado desconocido (open null)', () => {
    const stores = [restaurant('cerca', { open: null })];
    const dishes = [makeDish('a', 'cerca')];
    const out = filterDishesByContext(dishes, stores, { location: user });
    expect(out.map((d) => d.id)).toEqual(['a']);
  });

  it('devuelve vacío si no hay tiendas o todas están sin reparto', () => {
    const dishes = [makeDish('a', 'x')];
    expect(filterDishesByContext(dishes, [], {})).toEqual([]);
    expect(
      filterDishesByContext(dishes, [restaurant('x', { deliveryNotAvailable: true })], {}),
    ).toEqual([]);
  });

  it('el catálogo de fixtures de test es coherente', () => {
    expect(TEST_DISHES.length).toBeGreaterThan(5);
  });
});

describe('useHand', () => {
  const input: MatchInput = { mealType: 'cena', mood: 'feliz', budget: 'medio', diets: ['ninguna'] };
  const context = { location: user };

  beforeEach(() => {
    useCatalogStore.setState({
      status: 'ready',
      error: null,
      stores: TEST_RESTAURANTS,
      dishes: TEST_DISHES,
      nearestKm: null,
      version: 'test',
      loadedFor: null,
    });
  });

  it('reparte hasta 3 platos distintos, ordenados de mejor a peor encaje', async () => {
    const { result } = await renderHook(() => useHand(input, context));
    const hand = result.current.hand;
    expect(hand.length).toBe(3);
    expect(new Set(hand.map((r) => r.dish.id)).size).toBe(3);
    expect(hand[0].score).toBeGreaterThanOrEqual(hand[1].score);
    for (const r of hand) {
      expect(r.dish.mealTypes).toContain('cena');
    }
  });

  it('deal() reparte una mano nueva sin repetir los platos vistos', async () => {
    const { result } = await renderHook(() => useHand(input, context));
    const first = result.current.hand.map((r) => r.dish.id);

    await act(async () => {
      result.current.deal();
    });

    const second = result.current.hand.map((r) => r.dish.id);
    expect(second).toHaveLength(3);
    for (const id of second) expect(first).not.toContain(id);
  });

  it('cuando se acaban los platos nuevos vuelve a empezar sin quedarse vacío', async () => {
    const { result } = await renderHook(() => useHand(input, context));
    // Reparte hasta agotar el catálogo compatible.
    for (let i = 0; i < 20; i++) {
      await act(async () => {
        result.current.deal();
      });
      expect(result.current.hand.length).toBeGreaterThan(0);
    }
  });

  it('reset() limpia los vistos y vuelve a repartir', async () => {
    const { result } = await renderHook(() => useHand(input, context));
    await act(async () => {
      result.current.deal();
    });
    await act(async () => {
      result.current.reset();
    });
    expect(result.current.hand.length).toBe(3);
  });
});
