import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface FavoritesState {
  /** IDs de platos guardados ("Me apetece"). */
  saved: string[];
  hydrated: boolean;

  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      saved: [],
      hydrated: false,
      toggle: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
      remove: (id) => set((s) => ({ saved: s.saved.filter((x) => x !== id) })),
      clear: () => set({ saved: [] }),
    }),
    {
      name: 'moodfood.favorites.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ saved: s.saved }),
      onRehydrateStorage: () => () => {
        useFavoritesStore.setState({ hydrated: true });
      },
    },
  ),
);
