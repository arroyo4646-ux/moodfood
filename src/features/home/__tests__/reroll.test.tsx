/// <reference types="jest" />
import { fireEvent, render, screen } from '@testing-library/react-native';

import { useCatalogStore } from '@/store/catalogStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useLocationStore } from '@/store/locationStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { TEST_DISHES, TEST_RESTAURANTS } from '@/test/fixtures';

import HomeScreen from '../../../app/(tabs)/home';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Reanimated corre en el hilo nativo: mock ligero de su API para Jest.
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (c: unknown) => c },
    useSharedValue: (initial: number) => {
      const ref = React.useRef(null) as { current: { value: number; set: (v: number) => void } | null };
      if (!ref.current) {
        const sv = { value: initial, set: (v: number) => { sv.value = v; } };
        ref.current = sv;
      }
      return ref.current;
    },
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    withSpring: (v: number) => v,
    withTiming: (v: number, _config?: unknown, callback?: (finished: boolean) => void) => {
      if (typeof callback === 'function') callback(true);
      return v;
    },
    runOnJS: (fn: unknown) => fn,
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 34, left: 0, right: 0 }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  selectionAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { LinearGradient: (props: object) => React.createElement(View, props) };
});

jest.mock('@/features/glovo/client', () => ({
  reverseGeocode: jest.fn().mockResolvedValue(null),
}));

/** Busca el nombre del plato que muestra la tarjeta de resultado. */
function shownDishName(): string | undefined {
  const card = screen.getByTestId('result-card');
  const texts: string[] = [];
  const walk = (node: unknown) => {
    if (typeof node === 'string') {
      texts.push(node);
    } else if (Array.isArray(node)) {
      node.forEach(walk);
    } else if (node && typeof node === 'object' && 'children' in node) {
      walk((node as { children: unknown }).children);
    }
  };
  walk(card);
  return TEST_DISHES.find((d) => texts.includes(d.name))?.name;
}

beforeEach(() => {
  usePreferencesStore.getState().reset();
  useFavoritesStore.getState().clear();
  useLocationStore.getState().reset();
  useCatalogStore.setState({
    status: 'ready',
    error: null,
    stores: TEST_RESTAURANTS,
    dishes: TEST_DISHES,
    nearestKm: 0.3,
    version: 'test',
    loadedFor: null,
  });
});

describe('Home · "Sorpréndeme" y "Otra"', () => {
  it('cada "Otra" cambia de plato (no se queda siempre en el mismo)', async () => {
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByTestId('surprise-button'));

    const seen: string[] = [];
    const first = shownDishName();
    expect(first).toBeTruthy();
    seen.push(first!);

    for (let i = 0; i < 6; i++) {
      await fireEvent.press(screen.getByLabelText('Otra'));
      const next = shownDishName();
      expect(next).toBeTruthy();
      expect(next).not.toBe(seen[seen.length - 1]);
      seen.push(next!);
    }
    // Con el catálogo actual hay variedad real de platos.
    expect(new Set(seen).size).toBeGreaterThan(2);
  });
});
