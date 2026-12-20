import { Linking } from 'react-native';

import { useCatalogStore } from '@/store/catalogStore';
import { TEST_DISHES, TEST_RESTAURANTS } from '@/test/fixtures';

import {
  getDishUrl,
  getRestaurantUrl,
  openDishOnGlovo,
  openRestaurantOnGlovo,
  restaurantUrl,
} from '../openDelivery';

let openUrlSpy: jest.SpyInstance;

beforeEach(() => {
  openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  useCatalogStore.setState({
    status: 'ready',
    error: null,
    stores: TEST_RESTAURANTS,
    dishes: TEST_DISHES,
    nearestKm: null,
    version: null,
    loadedFor: null,
  });
});

afterEach(() => {
  openUrlSpy.mockRestore();
});

describe('enlaces de pedido a Glovo', () => {
  const restaurant = TEST_RESTAURANTS.find((r) => r.id === 'telepizza-madrid')!;
  const expected = 'https://glovoapp.com/es/es/madrid/stores/telepizza-madrid';
  const pepperoni = TEST_DISHES.find((d) => d.id === 'telepizza-pepe-pepperoni')!;
  const burger = TEST_DISHES.find((d) => d.id === 'vicio-cheeseburger-trufada')!;

  it('restaurantUrl devuelve la URL real de la tienda del restaurante', () => {
    expect(restaurantUrl(restaurant)).toBe(expected);
    expect(restaurantUrl(restaurant)).toBe(restaurant.url);
  });

  it('getRestaurantUrl resuelve por id en el catálogo cargado y devuelve undefined si no existe', () => {
    expect(getRestaurantUrl('telepizza-madrid')).toBe(expected);
    expect(getRestaurantUrl('no-existe')).toBeUndefined();
  });

  it('getDishUrl devuelve la ficha exacta del plato cuando existe productUrl', () => {
    expect(getDishUrl('telepizza-pepe-pepperoni')).toBe(pepperoni.productUrl);
    expect(getDishUrl('telepizza-pepe-pepperoni')).toContain('/products/pepe-pepperoni-mediana?');
    expect(getDishUrl('telepizza-pepe-pepperoni')).toContain('productId=41921863995');
    expect(getDishUrl('telepizza-pepe-pepperoni')).toContain('storeProductId=');
  });

  it('getDishUrl cae a la tienda del restaurante si el plato no tiene ficha', () => {
    expect(burger.productUrl).toBeUndefined();
    expect(getDishUrl('vicio-cheeseburger-trufada')).toBe(
      'https://glovoapp.com/es/es/madrid/stores/vicio-madrid',
    );
  });

  it('getDishUrl devuelve undefined si el plato no existe en el catálogo', () => {
    expect(getDishUrl('no-existe')).toBeUndefined();
  });

  it('openDishOnGlovo abre la ficha exacta del plato en Glovo', async () => {
    await openDishOnGlovo('telepizza-pepe-pepperoni');
    expect(openUrlSpy).toHaveBeenCalledTimes(1);
    expect(openUrlSpy).toHaveBeenCalledWith(pepperoni.productUrl);
  });

  it('openDishOnGlovo no hace nada con un id desconocido', async () => {
    await openDishOnGlovo('no-existe');
    expect(openUrlSpy).not.toHaveBeenCalled();
  });

  it('openDishOnGlovo absorbe errores al abrir el enlace', async () => {
    openUrlSpy.mockRejectedValueOnce(new Error('sin navegador'));
    await expect(openDishOnGlovo('telepizza-pepe-pepperoni')).resolves.toBeUndefined();
    expect(openUrlSpy).toHaveBeenCalledWith(pepperoni.productUrl);
  });

  it('openRestaurantOnGlovo abre la tienda exacta en Glovo', async () => {
    await openRestaurantOnGlovo('telepizza-madrid');
    expect(openUrlSpy).toHaveBeenCalledTimes(1);
    expect(openUrlSpy).toHaveBeenCalledWith(expected);
  });

  it('openRestaurantOnGlovo no hace nada con un id desconocido', async () => {
    await openRestaurantOnGlovo('no-existe');
    expect(openUrlSpy).not.toHaveBeenCalled();
  });

  it('openRestaurantOnGlovo absorbe errores al abrir el enlace', async () => {
    openUrlSpy.mockRejectedValueOnce(new Error('sin navegador'));
    await expect(openRestaurantOnGlovo('telepizza-madrid')).resolves.toBeUndefined();
    expect(openUrlSpy).toHaveBeenCalledWith(expected);
  });

  it('todas las tiendas del catálogo tienen una URL de Glovo válida', () => {
    for (const r of TEST_RESTAURANTS) {
      expect(getRestaurantUrl(r.id)).toBe(r.url);
      expect(r.url).toMatch(/^https:\/\/glovoapp\.com\/es\/es\/madrid\/stores\/[a-z0-9-]+$/);
    }
  });
});
