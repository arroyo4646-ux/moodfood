/** Utilidades geográficas para ordenar y filtrar restaurantes por cercanía. */

const EARTH_RADIUS_KM = 6371;

/** Radio por defecto (km) dentro del cual un restaurante "pilla cerca". */
export const NEARBY_RADIUS_KM = 5;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Distancia en kilómetros entre dos puntos (fórmula del haversine). */
export function haversineKm(latA: number, lonA: number, latB: number, lonB: number): number {
  const dLat = toRad(latB - latA);
  const dLon = toRad(lonB - lonA);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(latA)) * Math.cos(toRad(latB)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export interface Coords {
  latitude: number;
  longitude: number;
}

/** Distancia del usuario a una tienda, en kilómetros. */
export function distanceToStore(user: Coords, store: Coords): number {
  return haversineKm(user.latitude, user.longitude, store.latitude, store.longitude);
}

/**
 * IDs de restaurantes dentro del radio máximo. Si no hay ninguno dentro del
 * radio (p. ej. usuario lejos de Madrid) devuelve null para indicar que debe
 * usarse el catálogo completo sin filtrar por distancia.
 */
export function restaurantIdsWithinRadius(
  stores: { id: string; latitude: number; longitude: number }[],
  user: Coords,
  maxKm: number,
): Set<string> | null {
  const ids = new Set<string>();
  for (const store of stores) {
    if (distanceToStore(user, store) <= maxKm) ids.add(store.id);
  }
  return ids.size ? ids : null;
}

/** Formato corto de distancia en español: "850 m" o "3,2 km". */
export function formatDistance(km: number): string {
  if (km < 1) {
    const m = Math.max(50, Math.round(km * 1000 / 50) * 50);
    return `${m} m`;
  }
  return `${km.toFixed(1).replace('.', ',')} km`;
}
