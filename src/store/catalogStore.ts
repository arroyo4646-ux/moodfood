import { create } from 'zustand';

import { CATALOG_API_URL, CATALOG_RADIUS_KM } from '@/config/api';
import type { Dish, Restaurant } from '@/domain/types';

export type CatalogStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface CatalogMeta {
  radiusKm: number;
  storeCount: number;
  dishCount: number;
  nearestKm: number | null;
  version: string | null;
}

interface CatalogResponse {
  stores?: Restaurant[];
  dishes?: Dish[];
  meta?: Partial<CatalogMeta>;
}

export interface CatalogState {
  status: CatalogStatus;
  error: string | null;
  stores: Restaurant[];
  dishes: Dish[];
  nearestKm: number | null;
  version: string | null;
  /** Clave "lat,lon" para la que se cargó el catálogo actual. */
  loadedFor: string | null;
  /** Descarga el catálogo real de Glovo cercano a unas coordenadas. */
  loadFor: (
    coords: { latitude: number; longitude: number },
    opts?: { force?: boolean },
  ) => Promise<void>;
}

const TIMEOUT_MS = 12000;

let inFlight: { key: string; promise: Promise<void> } | null = null;

function coordsKey(coords: { latitude: number; longitude: number }): string {
  return `${coords.latitude.toFixed(4)},${coords.longitude.toFixed(4)}`;
}

function asArray<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : [];
}

export const useCatalogStore = create<CatalogState>()((set, get) => ({
  status: 'idle',
  error: null,
  stores: [],
  dishes: [],
  nearestKm: null,
  version: null,
  loadedFor: null,

  loadFor: async (coords, opts) => {
    const key = coordsKey(coords);
    const current = get();
    if (!opts?.force && current.loadedFor === key && current.status === 'ready') return;
    if (inFlight && inFlight.key === key) return inFlight.promise;

    const url =
      `${CATALOG_API_URL}/api/catalog?lat=${encodeURIComponent(coords.latitude)}` +
      `&lon=${encodeURIComponent(coords.longitude)}&radius=${CATALOG_RADIUS_KM}`;

    set({ status: 'loading', error: null, loadedFor: key });

    const promise = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as CatalogResponse;
        set({
          status: 'ready',
          error: null,
          stores: asArray(data.stores),
          dishes: asArray(data.dishes),
          nearestKm: data.meta?.nearestKm ?? null,
          version: data.meta?.version ?? null,
          loadedFor: key,
        });
      } catch {
        set({
          status: 'error',
          error: 'No se pudo cargar el catálogo cercano. Revisa tu conexión.',
          stores: [],
          dishes: [],
          nearestKm: null,
          loadedFor: key,
        });
      } finally {
        clearTimeout(timer);
        if (inFlight?.key === key) inFlight = null;
      }
    })();

    inFlight = { key, promise };
    return promise;
  },
}));
