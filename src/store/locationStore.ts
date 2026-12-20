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
  /** null hasta que se hidrata AsyncStorage. No se persiste. */
  hydrated: boolean;

  setStatus: (status: LocationStatus) => void;
  setLocation: (loc: { latitude: number; longitude: number; label: string | null }) => void;
  reset: () => void;
}

const initial = {
  status: 'idle' as LocationStatus,
  latitude: null,
  longitude: null,
  label: null,
};

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      ...initial,
      hydrated: false,
      setStatus: (status) => set({ status }),
      setLocation: (loc) => set({ status: 'granted', ...loc }),
      reset: () => set({ ...initial, hydrated: true }),
    }),
    {
      name: 'moodfood.location.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        status: s.status,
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
