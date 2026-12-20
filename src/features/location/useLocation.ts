import * as Location from 'expo-location';
import { useCallback, useEffect } from 'react';
import { AppState, Linking } from 'react-native';

import { NEARBY_RADIUS_KM } from '@/domain/geo';
import { reverseGeocode } from '@/features/glovo/client';
import { useLocationStore } from '@/store/locationStore';

/** Radio por defecto (km) dentro del cual un restaurante "pilla cerca". */
export { NEARBY_RADIUS_KM };

const POSITION_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * Pide permiso + posición y lo resuelve contra Glovo para obtener el barrio.
 * Guarda el resultado en `useLocationStore`.
 *
 * En iOS el permiso solo se pregunta una vez. Si el usuario lo denegó, la app
 * muestra "Abrir Ajustes" (`openSettings`) en vez de reintentar en silencio.
 */
export function useCurrentLocation() {
  const status = useLocationStore((s) => s.status);
  const latitude = useLocationStore((s) => s.latitude);
  const longitude = useLocationStore((s) => s.longitude);
  const label = useLocationStore((s) => s.label);
  const canAskAgain = useLocationStore((s) => s.canAskAgain);
  const setStatus = useLocationStore((s) => s.setStatus);
  const setCanAskAgain = useLocationStore((s) => s.setCanAskAgain);
  const setLocation = useLocationStore((s) => s.setLocation);
  const reset = useLocationStore((s) => s.reset);

  const resolve = useCallback(async () => {
    setStatus('requesting');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      setCanAskAgain(perm.canAskAgain ?? null);
      if (perm.status !== 'granted') {
        setStatus('denied');
        return;
      }

      const servicesEnabled = Location.hasServicesEnabledAsync
        ? await Location.hasServicesEnabledAsync()
        : true;
      if (!servicesEnabled) {
        setStatus('unavailable');
        return;
      }

      let position: Location.LocationObject | null = null;
      try {
        position = await withTimeout(
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
          POSITION_TIMEOUT_MS,
        );
      } catch {
        // Sin GPS/cobertura: usa la última posición conocida si existe.
        position = Location.getLastKnownPositionAsync
          ? await Location.getLastKnownPositionAsync()
          : null;
      }
      if (!position) {
        setStatus('unavailable');
        return;
      }

      const { latitude: lat, longitude: lng } = position.coords;
      const geo = await reverseGeocode(lat, lng);
      setLocation({ latitude: lat, longitude: lng, label: geo?.title ?? 'Tu ubicación' });
    } catch {
      setStatus('unavailable');
    }
  }, [setCanAskAgain, setLocation, setStatus]);

  const openSettings = useCallback(() => {
    void Linking.openSettings().catch(() => {});
  }, []);

  // Al volver de Ajustes, comprueba si el permiso ya está concedido y resuelve solo.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      void (async () => {
        try {
          if (!Location.getForegroundPermissionsAsync) return;
          const perm = await Location.getForegroundPermissionsAsync();
          setCanAskAgain(perm.canAskAgain ?? null);
          if (
            perm.status === 'granted' &&
            ['denied', 'unavailable'].includes(useLocationStore.getState().status)
          ) {
            await resolve();
          }
        } catch {
          // silencioso: es solo una comprobación de cortesía al volver a la app
        }
      })();
    });
    return () => subscription.remove();
  }, [resolve, setCanAskAgain]);

  return {
    status,
    latitude,
    longitude,
    label,
    canAskAgain,
    resolve,
    openSettings,
    clear: reset,
  };
}

/** Coordenadas actuales si ya se ha resuelto la ubicación. */
export function currentCoords(state: { latitude: number | null; longitude: number | null }) {
  return state.latitude != null && state.longitude != null
    ? { latitude: state.latitude, longitude: state.longitude }
    : null;
}
