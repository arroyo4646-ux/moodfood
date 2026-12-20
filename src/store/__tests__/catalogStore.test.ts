import { useCatalogStore } from '../catalogStore';
import { TEST_DISHES, TEST_RESTAURANTS } from '@/test/fixtures';

const originalFetch = globalThis.fetch;

function resetStore() {
  useCatalogStore.setState({
    status: 'idle',
    error: null,
    stores: [],
    dishes: [],
    nearestKm: null,
    version: null,
    loadedFor: null,
  });
}

beforeEach(() => {
  resetStore();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('catalogStore', () => {
  it('carga tiendas, platos y metadatos desde /api/catalog con lat/lon y radio 5', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        stores: TEST_RESTAURANTS,
        dishes: TEST_DISHES,
        meta: { radiusKm: 5, storeCount: 6, dishCount: 14, nearestKm: 0.3, version: 'v1' },
      }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await useCatalogStore.getState().loadFor({ latitude: 40.601, longitude: -3.707 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('/api/catalog?lat=40.601');
    expect(url).toContain('lon=-3.707');
    expect(url).toContain('radius=5');

    const state = useCatalogStore.getState();
    expect(state.status).toBe('ready');
    expect(state.stores).toEqual(TEST_RESTAURANTS);
    expect(state.dishes).toEqual(TEST_DISHES);
    expect(state.nearestKm).toBe(0.3);
    expect(state.version).toBe('v1');
  });

  it('no repite la petición para las mismas coordenadas salvo que se fuerce', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ stores: [], dishes: [], meta: {} }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await useCatalogStore.getState().loadFor({ latitude: 40.601, longitude: -3.707 });
    await useCatalogStore.getState().loadFor({ latitude: 40.601, longitude: -3.707 });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await useCatalogStore.getState().loadFor({ latitude: 40.601, longitude: -3.707 }, { force: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await useCatalogStore.getState().loadFor({ latitude: 40.4586, longitude: -3.4815 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('pasa a estado de error y vacía el catálogo si la API falla', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 }) as unknown as typeof fetch;
    await useCatalogStore.getState().loadFor({ latitude: 40.601, longitude: -3.707 });
    const state = useCatalogStore.getState();
    expect(state.status).toBe('error');
    expect(state.error).toBeTruthy();
    expect(state.stores).toEqual([]);
    expect(state.dishes).toEqual([]);
  });
});
