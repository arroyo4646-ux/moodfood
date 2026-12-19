import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Appearance = 'system' | 'light' | 'dark';

export interface ThemeState {
  appearance: Appearance;
  hydrated: boolean;
  setAppearance: (a: Appearance) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      appearance: 'system',
      hydrated: false,
      setAppearance: (appearance) => set({ appearance }),
    }),
    {
      name: 'moodfood.theme.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ appearance: s.appearance }),
      onRehydrateStorage: () => () => {
        useThemeStore.setState({ hydrated: true });
      },
    },
  ),
);
