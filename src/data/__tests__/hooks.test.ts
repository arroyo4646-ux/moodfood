import type { Dish, Restaurant } from '@/domain/types';

import { filterDishesByContext } from '../hooks';

function dish(id: string, restaurantId: string): Dish {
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

function restaurant(id: string, slug: string, latitude: number, longitude: number): Restaurant {
  return {
    id,
    name: id,
    slug,
    address: `${id}, Madrid`,
    latitude,
    longitude,
    url: `https://glovoapp.com/es/es/madrid/stores/${slug}`,
  };
}

const restaurants = [
  restaurant('cerca', 'cerca', 40.42, -3.70),
  restaurant('lejos', 'lejos', 40.60, -3.70),
];
const dishes = [dish('a', 'cerca'), dish('b', 'lejos')];

describe('filterDishesByContext', () => {
  it('sin contexto devuelve todo el catálogo', () => {
    expect(filterDishesByContext(dishes, restaurants, {})).toEqual(dishes);
  });

  it('filtra por cercanía al usuario', () => {
    const out = filterDishesByContext(dishes, restaurants, {
      location: { latitude: 40.4168, longitude: -3.7038 },
    });
    expect(out.map((d) => d.id)).toEqual(['a']);
  });

  it('excluye tiendas cerradas o sin reparto conocidas', () => {
    const out = filterDishesByContext(dishes, restaurants, {
      availability: new Map([['cerca', { open: false, deliveryNotAvailable: false }]]),
    });
    expect(out.map((d) => d.id)).toEqual(['b']);
  });

  it('ignora tiendas con estado desconocido (null)', () => {
    const out = filterDishesByContext(dishes, restaurants, {
      availability: new Map([['cerca', null]]),
    });
    expect(out.map((d) => d.id)).toEqual(['a', 'b']);
  });

  it('si el filtro deja el catálogo vacío, hace fallback a todo', () => {
    const out = filterDishesByContext(dishes, restaurants, {
      location: { latitude: 40.4168, longitude: -3.7038 },
      availability: new Map([['cerca', { open: false, deliveryNotAvailable: false }]]),
    });
    expect(out.map((d) => d.id)).toEqual(['a', 'b']);
  });
});
