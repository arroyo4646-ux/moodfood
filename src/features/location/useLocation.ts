import * as Location from 'expo-location';
import { useCallback } from 'react';

import { NEARBY_RADIUS_KM } from '@/domain/geo';
import { reverseGeocode } from '@/features/glovo/client';
import { useLocationStore } from '@/store/locationStore';

/** Radio por defecto (km) dentro del cual un restaurante "pilla cerca". */
export { NEARBY_RADIUS_KM };

/**
 * Pide permiso + posición y lo resuelve contra Glovo para obtener el barrio.
 * Guarda el resultado en `useLocationStore`. Es tolerante: si algo falla,
 * deja el estado en 'unavailable' o 'denied' para que la UI lo comunique.
 */
export function useCurrentLocation() {
  const status = useLocationStore((s) => s.status);
  const latitude = useLocationStore((s) => s.latitude);
  const longitude = useLocationStore((s) => s.longitude);
  const label = useLocationStore((s) => s.label);
  const setStatus = useLocationStore((s) => s.setStatus);
  const setLocation = useLocationStore((s) => s.setLocation);
  const reset = useLocationStore((s) => s.reset);

  const resolve = useCallback(async () => {
    setStatus('requesting');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setStatus('denied');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: lat, longitude: lng } = pos.coords;
      const geo = await reverseGeocode(lat, lng);
      setLocation({ latitude: lat, longitude: lng, label: geo?.title ?? 'Tu ubicación' });
    } catch {
      setStatus('unavailable');
    }
  }, [setLocation, setStatus]);

  return { status, latitude, longitude, label, resolve, clear: reset };
}

/** Coordenadas actuales si ya se ha resuelto la ubicación. */
export function currentCoords(state: { latitude: number | null; longitude: number | null }) {
  return state.latitude != null && state.longitude != null
    ? { latitude: state.latitude, longitude: state.longitude }
    : null;
}
