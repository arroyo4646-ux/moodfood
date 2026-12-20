import { fetchStoreAvailability, reverseGeocode } from '../client';

const originalFetch = globalThis.fetch;

function jsonResponse(body: unknown, ok = true): Response {
  return {
    ok,
    status: ok ? 200 : 404,
    json: async () => body,
  } as unknown as Response;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('cliente Glovo', () => {
  it('reverseGeocode devuelve la dirección y el código de ciudad', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(
      jsonResponse({
        placeId: 'ChIJ123',
        cityCode: 'MAD',
        countryCode: 'ES',
        title: 'Centro, Madrid',
        fullAddress: 'Centro, Madrid, España',
        latitude: 40.4168,
        longitude: -3.7038,
      }),
    );
    const geo = await reverseGeocode(40.4168, -3.7038);
    expect(geo?.cityCode).toBe('MAD');
    expect(geo?.title).toContain('Madrid');
  });

  it('reverseGeocode devuelve null si la respuesta no es válida', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(jsonResponse({}, false));
    await expect(reverseGeocode(1, 2)).resolves.toBeNull();
  });

  it('fetchStoreAvailability devuelve open y deliveryNotAvailable', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(
      jsonResponse({ open: true, deliveryNotAvailable: false }),
    );
    const a = await fetchStoreAvailability('telepizza-madrid');
    expect(a).toEqual({ open: true, deliveryNotAvailable: false });
  });

  it('fetchStoreAvailability devuelve null si falla la red', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    await expect(fetchStoreAvailability('telepizza-madrid')).resolves.toBeNull();
  });
});
