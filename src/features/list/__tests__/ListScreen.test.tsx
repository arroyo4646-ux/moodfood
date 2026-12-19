import { fireEvent, render, screen } from '@testing-library/react-native';

import { useFavoritesStore } from '@/store/favoritesStore';

import { ListScreen } from '../ListScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View, ScrollView } = require('react-native');
  return {
    __esModule: true,
    default: { View, ScrollView, createAnimatedComponent: (c: unknown) => c },
    useSharedValue: (initial: number) => {
      const ref = React.useRef(null);
      if (ref.current === null) {
        const sv: { value: number; set: (v: number) => void } = { value: initial, set: () => {} };
        sv.set = (v: number) => {
          sv.value = v;
        };
        ref.current = sv;
      }
      return ref.current;
    },
    useAnimatedStyle: () => ({}),
    withSpring: (toValue: number) => toValue,
    withTiming: (toValue: number, _config: unknown, callback?: (finished: boolean) => void) => {
      if (typeof callback === 'function') callback(true);
      return toValue;
    },
    runOnJS: (fn: unknown) => fn,
  };
});

// El arte generativo es un contrato compartido: aquí basta un View con el emoji.
jest.mock('@/components/dish/DishArt', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return {
    DishArt: ({ emoji, testID }: { emoji: string; testID?: string }) =>
      React.createElement(View, { testID }, React.createElement(Text, null, emoji)),
  };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'light' },
}));

const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({
  router: { navigate: (...a: unknown[]) => mockNavigate(...a) },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

beforeEach(() => {
  mockNavigate.mockClear();
  useFavoritesStore.setState({ saved: [] });
});

describe('ListScreen', () => {
  it('muestra el estado vacío y navega a Descubrir', async () => {
    await render(<ListScreen />);
    expect(screen.getByTestId('list-empty')).toBeTruthy();
    expect(screen.getByText('Aún no has guardado nada')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('list-empty-cta'));
    expect(mockNavigate).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('resuelve y muestra los platos guardados con su contador', async () => {
    useFavoritesStore.setState({ saved: ['pizza-margarita', 'ramen'] });
    await render(<ListScreen />);
    expect(screen.getByText('Pizza margarita')).toBeTruthy();
    expect(screen.getByText('Ramen')).toBeTruthy();
    expect(screen.getByText('2 platos')).toBeTruthy();
  });

  it('quita un plato al pulsar su botón de quitar', async () => {
    useFavoritesStore.setState({ saved: ['pizza-margarita', 'ramen'] });
    await render(<ListScreen />);
    await fireEvent.press(screen.getByTestId('dish-remove-pizza-margarita'));
    expect(useFavoritesStore.getState().saved).toEqual(['ramen']);
    expect(screen.queryByTestId('dish-card-pizza-margarita')).toBeNull();
  });

  it('abre el detalle y permite quitar desde ahí', async () => {
    useFavoritesStore.setState({ saved: ['pizza-margarita'] });
    await render(<ListScreen />);
    await fireEvent.press(screen.getByTestId('dish-card-pizza-margarita'));
    expect(screen.getByTestId('dish-detail-sheet')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('dish-detail-remove'));
    expect(useFavoritesStore.getState().saved).toEqual([]);
    expect(screen.queryByTestId('dish-detail-sheet')).toBeNull();
  });
});
