/**
 * Backend propio de Moodfood (catálogo real de Glovo + media) expuesto por Tailscale Serve en la VM.
 * Se puede sobreescribir con EXPO_PUBLIC_CATALOG_API_URL (p. ej. para desarrollo local).
 */
export const CATALOG_API_URL = (
  process.env.EXPO_PUBLIC_CATALOG_API_URL ?? 'https://t3-vm.tail4b4933.ts.net:8444'
).replace(/\/+$/, '');

/** Radio máximo (km) para considerar tiendas de Glovo "cerca de ti". */
export const CATALOG_RADIUS_KM = 5;
