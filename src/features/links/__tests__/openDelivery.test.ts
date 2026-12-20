import { Linking } from 'react-native';

import { useCatalogStore } from '@/store/catalogStore';
import { TEST_RESTAURANTS } from '@/test/fixtures';

import { getRestaurantUrl, openRestaurantOnGlovo, restaurantUrl } from '../openDelivery';

let openUrlSpy: jest.SpyInstance;

beforeEach(() => {
  openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  useCatalogStore.setState({
    status: 'ready',
    error: null,
    stores: TEST_RESTAURANTS,
    dishes: [],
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

  it('restaurantUrl devuelve la URL real de la tienda del restaurante', () => {
    expect(restaurantUrl(restaurant)).toBe(expected);
    expect(restaurantUrl(restaurant)).toBe(restaurant.url);
  });

  it('getRestaurantUrl resuelve por id en el catálogo cargado y devuelve undefined si no existe', () => {
    expect(getRestaurantUrl('telepizza-madrid')).toBe(expected);
    expect(getRestaurantUrl('no-existe')).toBeUndefined();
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
