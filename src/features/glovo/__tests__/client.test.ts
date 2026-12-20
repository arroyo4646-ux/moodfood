import { reverseGeocode } from '../client';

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

describe('cliente Glovo (geocodificación)', () => {
  it('reverseGeocode devuelve la dirección y el código de ciudad', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(
      jsonResponse({
        placeId: 'ChIJ123',
        cityCode: 'TCC',
        countryCode: 'ES',
        title: 'Tres Cantos, Madrid',
        fullAddress: 'Tres Cantos, Madrid, España',
        latitude: 40.601,
        longitude: -3.707,
      }),
    );
    const geo = await reverseGeocode(40.601, -3.707);
    expect(geo?.cityCode).toBe('TCC');
    expect(geo?.title).toContain('Tres Cantos');
  });

  it('reverseGeocode devuelve null si la respuesta no es válida', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(jsonResponse({}, false));
    await expect(reverseGeocode(1, 2)).resolves.toBeNull();
  });

  it('reverseGeocode devuelve null si falla la red', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    await expect(reverseGeocode(40.601, -3.707)).resolves.toBeNull();
  });
});
