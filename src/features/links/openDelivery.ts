import { Linking } from 'react-native';

import type { Dish, Restaurant } from '@/domain/types';
import { useCatalogStore } from '@/store/catalogStore';

/** URL de la tienda concreta en Glovo donde se vende el plato. */
export function restaurantUrl(restaurant: Restaurant): string {
  return restaurant.url;
}

/** URL de la tienda de Glovo por id de restaurante (undefined si no está en el catálogo cargado). */
export function getRestaurantUrl(restaurantId: string): string | undefined {
  return useCatalogStore.getState().stores.find((r) => r.id === restaurantId)?.url;
}

/**
 * URL para pedir un plato: primero la ficha exacta del producto en Glovo
 * (`productUrl`, con productId + storeProductId); si el plato no tiene ficha
 * (p. ej. datos antiguos sin ids), cae a la tienda del restaurante.
 */
export function getDishUrl(dishId: string): string | undefined {
  const { dishes, stores } = useCatalogStore.getState();
  const dish: Dish | undefined = dishes.find((d) => d.id === dishId);
  if (!dish) return undefined;
  if (dish.productUrl) return dish.productUrl;
  return stores.find((r) => r.id === dish.restaurantId)?.url;
}

async function openUrl(url: string | undefined): Promise<void> {
  if (!url) return;
  try {
    await Linking.openURL(url);
  } catch {
    // Si el sistema no puede abrir el enlace, no rompemos la pantalla.
  }
}

/**
 * Abre la ficha exacta del plato en Glovo (app o navegador).
 * La tienda y la dirección del usuario ya deben estar configuradas en Glovo;
 * añadir a la cesta es un toque dentro de Glovo (no hay API pública para hacerlo desde fuera).
 */
export async function openDishOnGlovo(dishId: string): Promise<void> {
  await openUrl(getDishUrl(dishId));
}

/** Abre la tienda del restaurante en Glovo (fallback si no hay ficha de plato). */
export async function openRestaurantOnGlovo(restaurantId: string): Promise<void> {
  await openUrl(getRestaurantUrl(restaurantId));
}
