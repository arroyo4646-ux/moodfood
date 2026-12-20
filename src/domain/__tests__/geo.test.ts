import {
  formatDistance,
  haversineKm,
  NEARBY_RADIUS_KM,
  restaurantIdsWithinRadius,
} from '@/domain/geo';

describe('domain/geo', () => {
  it('calcula distancias reales (haversine)', () => {
    // Madrid centro (Sol) a ~ Telepizza (Príncipe de Vergara 55): unos 4 km.
    const sol = { latitude: 40.4168, longitude: -3.7038 };
    const telepizza = { latitude: 40.4293444, longitude: -3.6797508 };
    const km = haversineKm(sol.latitude, sol.longitude, telepizza.latitude, telepizza.longitude);
    expect(km).toBeGreaterThan(2);
    expect(km).toBeLessThan(4);
    // Mismo punto = 0.
    expect(haversineKm(sol.latitude, sol.longitude, sol.latitude, sol.longitude)).toBe(0);
  });

  it('formatea distancias en metros y kilómetros', () => {
    expect(formatDistance(0.85)).toBe('850 m');
    expect(formatDistance(3.2)).toBe('3,2 km');
    expect(formatDistance(0)).toBe('50 m');
  });

  it('NEARBY_RADIUS_KM es 5', () => {
    expect(NEARBY_RADIUS_KM).toBe(5);
  });

  it('dentro del radio devuelve las tiendas cercanas y fuera devuelve un set vacío', () => {
    const user = { latitude: 40.4168, longitude: -3.7038 };
    const stores = [
      { id: 'cerca', latitude: 40.42, longitude: -3.70 }, // ~0.5 km
      { id: 'lejos', latitude: 40.60, longitude: -3.70 }, // ~20 km
    ];
    const nearby = restaurantIdsWithinRadius(stores, user, NEARBY_RADIUS_KM);
    expect(nearby.has('cerca')).toBe(true);
    expect(nearby.has('lejos')).toBe(false);
    expect(nearby.size).toBe(1);

    const farAway = restaurantIdsWithinRadius([stores[1]], user, NEARBY_RADIUS_KM);
    expect(farAway.size).toBe(0);
  });
});
