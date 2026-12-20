import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { BudgetId, DietId } from '@/domain/types';

export interface PreferencesState {
  diets: DietId[];
  budget: BudgetId;
  /** true cuando el usuario ya terminó el onboarding. */
  onboarded: boolean;
  /** true cuando AsyncStorage ya se ha leído. No se persiste. */
  hydrated: boolean;

  toggleDiet: (id: DietId) => void;
  setDiets: (ids: DietId[]) => void;
  setBudget: (budget: BudgetId) => void;
  completeOnboarding: () => void;
  reset: () => void;
}

const initial = {
  diets: ['ninguna'] as DietId[],
  budget: 'medio' as BudgetId,
  onboarded: false,
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...initial,
      hydrated: false,
      toggleDiet: (id) =>
        set((s) => {
          if (id === 'ninguna') return { diets: ['ninguna'] };
          const next = s.diets.includes(id)
            ? s.diets.filter((d) => d !== id)
            : [...s.diets.filter((d) => d !== 'ninguna'), id];
          return { diets: next.length ? next : ['ninguna'] };
        }),
      setDiets: (diets) => set({ diets }),
      setBudget: (budget) => set({ budget }),
      completeOnboarding: () => set({ onboarded: true }),
      reset: () => set({ ...initial }),
    }),
    {
      name: 'moodfood.preferences.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        diets: s.diets,
        budget: s.budget,
        onboarded: s.onboarded,
      }),
      onRehydrateStorage: () => () => {
        usePreferencesStore.setState({ hydrated: true });
      },
    },
  ),
);