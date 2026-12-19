import { Linking } from 'react-native';

import { RESTAURANTS } from '@/data/catalog';
import type { Restaurant } from '@/domain/types';

/** URL de la tienda concreta en Glovo donde se vende el plato. */
export function restaurantUrl(restaurant: Restaurant): string {
  return restaurant.url;
}

/** URL de la tienda de Glovo por id de restaurante (undefined si no existe). */
export function getRestaurantUrl(restaurantId: string): string | undefined {
  return RESTAURANTS.find((r) => r.id === restaurantId)?.url;
}

/**
 * Abre la tienda concreta del restaurante en Glovo (app o navegador).
 * Así el pedido aterriza en el menú real del local, no en una búsqueda genérica.
 */
export async function openRestaurantOnGlovo(restaurantId: string): Promise<void> {
  const url = getRestaurantUrl(restaurantId);
  if (!url) return;
  try {
    await Linking.openURL(url);
  } catch {
    // Si el sistema no puede abrir el enlace, no rompemos la pantalla.
  }
}
