import { Linking } from 'react-native';

import type { DeliveryAppId } from '@/domain/types';

const HOSTS: Record<DeliveryAppId, string> = {
  justeat: 'https://www.just-eat.es',
  ubereats: 'https://www.ubereats.com/es',
  glovo: 'https://glovoapp.com/es',
};

/** URL del buscador de la app de delivery para un plato/categoría. */
export function deliverySearchUrl(app: DeliveryAppId, query: string): string {
  return `${HOSTS[app]}/search?q=${encodeURIComponent(query)}`;
}

/** Abre la app de delivery (o el navegador) con la búsqueda del plato. */
export async function openDeliverySearch(app: DeliveryAppId, query: string): Promise<void> {
  const url = deliverySearchUrl(app, query);
  const supported = await Linking.canOpenURL(url).catch(() => false);
  if (supported) await Linking.openURL(url);
}
