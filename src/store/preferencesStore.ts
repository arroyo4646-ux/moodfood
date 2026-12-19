import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { BudgetId, DeliveryAppId, DietId } from '@/domain/types';

export interface PreferencesState {
  diets: DietId[];
  deliveryApps: DeliveryAppId[];
  budget: BudgetId;
  /** true cuando el usuario ya terminó el onboarding. */
  onboarded: boolean;
  /** true cuando AsyncStorage ya se ha leído. No se persiste. */
  hydrated: boolean;

  toggleDiet: (id: DietId) => void;
  setDiets: (ids: DietId[]) => void;
  toggleDeliveryApp: (id: DeliveryAppId) => void;
  setDeliveryApps: (ids: DeliveryAppId[]) => void;
  setBudget: (budget: BudgetId) => void;
  completeOnboarding: () => void;
  reset: () => void;
}

const initial = {
  diets: ['ninguna'] as DietId[],
  deliveryApps: ['glovo'] as DeliveryAppId[],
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
      toggleDeliveryApp: (id) =>
        set((s) => ({
          deliveryApps: s.deliveryApps.includes(id)
            ? s.deliveryApps.filter((a) => a !== id)
            : [...s.deliveryApps, id],
        })),
      setDeliveryApps: (deliveryApps) => set({ deliveryApps }),
      setBudget: (budget) => set({ budget }),
      completeOnboarding: () => set({ onboarded: true }),
      reset: () => set({ ...initial }),
    }),
    {
      name: 'moodfood.preferences.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        diets: s.diets,
        deliveryApps: s.deliveryApps,
        budget: s.budget,
        onboarded: s.onboarded,
      }),
      onRehydrateStorage: () => () => {
        // Solo Glovo está integrado: descartamos apps antiguas persistidas.
        usePreferencesStore.setState((s) => ({
          hydrated: true,
          deliveryApps: s.deliveryApps.filter((a) => a === 'glovo'),
        }));
      },
    },
  ),
);
