import { RESTAURANTS } from '@/data/catalog';

/**
 * Cliente mínimo de la API pública de Glovo (mismos endpoints que usa su web).
 * Sin autenticación: se usa una sesión anónima estable como hace la propia web.
 * Todo es best-effort: si la red o la API fallan, devolvemos null y la app
 * sigue funcionando con el catálogo local.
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
    'Glovo-Location-City-Code': 'MAD',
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

/** Convierte coordenadas en una dirección/barrio de Madrid (o null si falla o no es Madrid). */
export async function reverseGeocode(latitude: number, longitude: number): Promise<GeocodedAddress | null> {
  const data = await get<GeocodedAddress>(
    `/v3/addresslookup/pub/coordinates?latitude=${latitude}&longitude=${longitude}&allowFallback=true`,
  );
  if (!data || !data.cityCode) return null;
  return data;
}

export interface StoreAvailability {
  open: boolean;
  deliveryNotAvailable: boolean;
}

/** Estado abierto/reparte de una tienda por slug (o null si no se pudo obtener). */
export async function fetchStoreAvailability(slug: string): Promise<StoreAvailability | null> {
  interface StoreResponse {
    open?: boolean;
    deliveryNotAvailable?: boolean;
  }
  const data = await get<StoreResponse>(`/v3/stores/${slug}?includeClosed=true&includeDisabled=false`);
  if (!data || typeof data.open !== 'boolean') return null;
  return {
    open: data.open,
    deliveryNotAvailable: data.deliveryNotAvailable ?? false,
  };
}

const cache = new Map<string, { at: number; value: StoreAvailability | null }>();
const TTL = 5 * 60 * 1000; // 5 minutos

/**
 * Estado de todas las tiendas del catálogo, cacheado y con timeout corto.
 * Las peticiones se hacen en paralelo y se resuelven de forma individual
 * (una tienda caída no bloquea a las demás).
 */
export async function fetchCatalogAvailability(
  slugs: string[] = RESTAURANTS.map((r) => r.slug),
): Promise<Map<string, StoreAvailability | null>> {
  const result = new Map<string, StoreAvailability | null>();
  const now = Date.now();
  const toFetch = slugs.filter((s) => {
    const hit = cache.get(s);
    if (hit && now - hit.at < TTL) {
      result.set(s, hit.value);
      return false;
    }
    return true;
  });

  await Promise.all(
    toFetch.map(async (slug) => {
      const value = await fetchStoreAvailability(slug);
      cache.set(slug, { at: Date.now(), value });
      result.set(slug, value);
    }),
  );

  return result;
}
