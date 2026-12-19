import { DISHES, RESTAURANTS } from '@/data/catalog';
import {
  BUDGETS,
  budgetForPrice,
  DELIVERY_APPS,
  DIETS,
  formatPrice,
  GLOVO_YELLOW,
  MEAL_TYPES,
  MOODS,
} from '@/domain/catalogData';
import { DISH_PHOTOS, GLOVO_LOGO, RESTAURANT_COVERS, RESTAURANT_LOGOS } from '@/media/images';

// Emojis pictográficos (no marcas legales reales como ® o ™ de las marcas del menú).
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}]/u;
const GLOVO_STORE_URL = /^https:\/\/glovoapp\.com\/es\/es\/madrid\/stores\/[a-z0-9-]+$/;

describe('catálogo real de Madrid (Glovo)', () => {
  it('tiene un catálogo amplio de platos y restaurantes', () => {
    expect(DISHES.length).toBeGreaterThanOrEqual(100);
    expect(RESTAURANTS.length).toBeGreaterThanOrEqual(20);
  });

  it('los ids de platos y restaurantes son únicos', () => {
    const dishIds = DISHES.map((d) => d.id);
    const restaurantIds = RESTAURANTS.map((r) => r.id);
    expect(new Set(dishIds).size).toBe(dishIds.length);
    expect(new Set(restaurantIds).size).toBe(restaurantIds.length);
  });

  it('cada plato apunta a un restaurante existente', () => {
    const byId = new Map(RESTAURANTS.map((r) => [r.id, r]));
    for (const dish of DISHES) {
      expect(byId.has(dish.restaurantId)).toBe(true);
    }
  });

  it('cada restaurante tiene al menos un plato, dirección y nombre', () => {
    for (const restaurant of RESTAURANTS) {
      expect(restaurant.name.trim().length).toBeGreaterThan(0);
      expect(restaurant.address.trim().length).toBeGreaterThan(0);
      expect(DISHES.some((d) => d.restaurantId === restaurant.id)).toBe(true);
    }
  });

  it('cada restaurante enlaza a su tienda exacta de Glovo en Madrid', () => {
    for (const restaurant of RESTAURANTS) {
      expect(restaurant.url).toMatch(GLOVO_STORE_URL);
      expect(restaurant.url.endsWith(`/stores/${restaurant.slug}`)).toBe(true);
    }
  });

  it('los platos tienen nombre, descripción, keywords, precio real y presupuesto coherente', () => {
    for (const dish of DISHES) {
      expect(dish.name.trim().length).toBeGreaterThan(0);
      expect(typeof dish.description).toBe('string');
      expect(dish.keywords.length).toBeGreaterThan(0);
      expect(Number.isFinite(dish.price)).toBe(true);
      expect(dish.price).toBeGreaterThan(0);
      expect(dish.mealTypes.length).toBeGreaterThan(0);
      expect(dish.budget).toBe(budgetForPrice(dish.price));
      expect(BUDGETS.some((b) => b.id === dish.budget)).toBe(true);
    }
  });

  it('no marca dietas sin apoyo: vegano implica vegetariano', () => {
    for (const dish of DISHES) {
      if (dish.vegan) {
        expect(dish.vegetarian).toBe(true);
        expect(dish.lactoseFree).toBe(true);
      }
    }
  });

  it('cubre todos los tipos de comida, ánimos y dietas', () => {
    for (const meal of MEAL_TYPES) {
      expect(DISHES.some((d) => d.mealTypes.includes(meal.id))).toBe(true);
    }
    for (const mood of MOODS) {
      expect(DISHES.some((d) => d.moods.includes(mood.id))).toBe(true);
    }
    expect(DISHES.some((d) => d.vegetarian)).toBe(true);
    expect(DISHES.some((d) => d.vegan)).toBe(true);
    expect(DISHES.some((d) => d.glutenFree)).toBe(true);
    expect(DISHES.some((d) => d.lactoseFree)).toBe(true);
    expect(DISHES.some((d) => !d.vegetarian && !d.vegan && !d.glutenFree && !d.lactoseFree)).toBe(true);
    expect(DIETS.map((d) => d.id)).toEqual(['ninguna', 'vegetariano', 'vegano', 'sin_gluten', 'sin_lactosa']);
  });

  it('cada plato tiene foto real local y cada restaurante portada y logo', () => {
    for (const dish of DISHES) {
      expect(DISH_PHOTOS[dish.id]).toBeTruthy();
    }
    for (const restaurant of RESTAURANTS) {
      expect(RESTAURANT_LOGOS[restaurant.id]).toBeTruthy();
      expect(RESTAURANT_COVERS[restaurant.id]).toBeTruthy();
    }
    expect(Object.keys(DISH_PHOTOS).sort()).toEqual(DISHES.map((d) => d.id).sort());
    expect(Object.keys(RESTAURANT_LOGOS).sort()).toEqual(RESTAURANTS.map((r) => r.id).sort());
    expect(Object.keys(RESTAURANT_COVERS).sort()).toEqual(RESTAURANTS.map((r) => r.id).sort());
    expect(GLOVO_LOGO).toBeTruthy();
  });

  it('no hay emojis inventados en nombres, descripciones, keywords ni direcciones', () => {
    for (const dish of DISHES) {
      expect(EMOJI.test(dish.name)).toBe(false);
      expect(EMOJI.test(dish.description)).toBe(false);
      for (const k of dish.keywords) {
        expect(EMOJI.test(k)).toBe(false);
        expect(k.trim().length).toBeGreaterThan(0);
      }
    }
    for (const restaurant of RESTAURANTS) {
      expect(EMOJI.test(restaurant.name)).toBe(false);
      expect(EMOJI.test(restaurant.address)).toBe(false);
    }
  });

  it('el dominio ya no usa campos inventados de minutos ni emojis', () => {
    for (const dish of DISHES) {
      expect(dish).not.toHaveProperty('emoji');
      expect(dish).not.toHaveProperty('minutes');
    }
    for (const mood of MOODS) {
      expect(mood).not.toHaveProperty('emoji');
    }
    for (const meal of MEAL_TYPES) {
      expect(meal).not.toHaveProperty('emoji');
    }
  });

  it('solo Glovo está activo como app de delivery, con su amarillo de marca', () => {
    expect(DELIVERY_APPS).toEqual([{ id: 'glovo', name: 'Glovo', color: '#FFC244' }]);
    expect(GLOVO_YELLOW).toBe('#FFC244');
  });

  it('deriva el presupuesto del precio real', () => {
    expect(budgetForPrice(9)).toBe('barato');
    expect(budgetForPrice(9.01)).toBe('medio');
    expect(budgetForPrice(16)).toBe('medio');
    expect(budgetForPrice(16.01)).toBe('caro');
  });

  it('formatea precios en euros con coma decimal', () => {
    expect(formatPrice(18.95)).toBe('18,95 €');
    expect(formatPrice(9)).toBe('9,00 €');
  });
});
