import { TEST_DISHES } from '@/test/fixtures';
import type { Dish, Restaurant } from '@/domain/types';

import { filterDishesByContext } from '../hooks';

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
