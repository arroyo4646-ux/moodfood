import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

export interface LocationState {
  status: LocationStatus;
  latitude: number | null;
  longitude: number | null;
  /** Barrio/zona resuelto por Glovo (p. ej. "Tres Cantos, Madrid"). */
  label: string | null;
  /** false = iOS ya no volverá a mostrar el permiso; hay que ir a Ajustes. */
  canAskAgain: boolean | null;
  /** null hasta que se hidrata AsyncStorage. No se persiste. */
  hydrated: boolean;

  setStatus: (status: LocationStatus) => void;
  setCanAskAgain: (canAskAgain: boolean | null) => void;
  setLocation: (loc: { latitude: number; longitude: number; label: string | null }) => void;
  reset: () => void;
}

const initial = {
  status: 'idle' as LocationStatus,
  latitude: null,
  longitude: null,
  label: null,
  canAskAgain: null,
};

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      ...initial,
      hydrated: false,
      setStatus: (status) => set({ status }),
      setCanAskAgain: (canAskAgain) => set({ canAskAgain }),
      setLocation: (loc) => set({ status: 'granted', ...loc }),
      reset: () => set({ ...initial, hydrated: true }),
    }),
    {
      name: 'moodfood.location.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        // 'requesting' no debe persistirse: si la app se cierra a mitad, quedaría bloqueada.
        status: s.status === 'requesting' ? 'idle' : s.status,
        latitude: s.latitude,
        longitude: s.longitude,
        label: s.label,
      }),
      onRehydrateStorage: () => () => {
        useLocationStore.setState({ hydrated: true });
      },
    },
  ),
);
