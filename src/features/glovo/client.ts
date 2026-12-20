/**
 * Cliente mínimo de la API pública de Glovo para geocodificar coordenadas.
 * El catálogo, las fotos y el estado de las tiendas los sirve nuestro backend.
 */

const BASE = 'https://api.glovoapp.com';
const SESSION_ID = '11111111-2222-4333-8444-555555555555';
const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';

function headers(): Record<string, string> {
  return {
    'Glovo-Perseus-Session-Id': SESSION_ID,
    'Glovo-Perseus-Session-Timestamp': String(Date.now()),
    'Glovo-Api-Version': '8',
    'Glovo-Location-Country-Code': 'ES',
    'Glovo-Language-Code': 'es',
    'Glovo-App-Context': 'web',
    Accept: 'application/json',
    'User-Agent': UA,
  };
}

async function get<T>(path: string, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(BASE + path, { headers: headers(), signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface GeocodedAddress {
  placeId: string;
  cityCode: string;
  countryCode: string;
  title: string;
  fullAddress: string | null;
  latitude: number | null;
  longitude: number | null;
}

/** Convierte coordenadas en una dirección/barrio legible (o null si falla). */
export async function reverseGeocode(latitude: number, longitude: number): Promise<GeocodedAddress | null> {
  const data = await get<GeocodedAddress>(
    `/v3/addresslookup/pub/coordinates?latitude=${latitude}&longitude=${longitude}&allowFallback=true`,
  );
  if (!data || !data.cityCode) return null;
  return data;
}
