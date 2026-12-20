import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { useCatalogStore } from '@/store/catalogStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useLocationStore } from '@/store/locationStore';
import { TEST_DISHES, TEST_RESTAURANTS } from '@/test/fixtures';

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
    useReducedMotion: () => false,
    withSpring: (toValue: number) => toValue,
    withTiming: (toValue: number, _config: unknown, callback?: (finished: boolean) => void) => {
      if (typeof callback === 'function') callback(true);
      return toValue;
    },
    runOnJS: (fn: unknown) => fn,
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

const PEPPERONI = 'telepizza-pepe-pepperoni';
const BURGER = 'vicio-cheeseburger-trufada';

let openUrlSpy: jest.SpyInstance;

beforeEach(() => {
  mockNavigate.mockClear();
  useFavoritesStore.setState({ saved: [] });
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
  openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
});

afterEach(() => {
  openUrlSpy.mockRestore();
});

describe('ListScreen', () => {
  it('muestra el estado vacío y navega a Descubrir', async () => {
    await render(<ListScreen />);
    expect(screen.getByTestId('list-empty')).toBeTruthy();
    expect(screen.getByText('Aún no has guardado nada')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('list-empty-cta'));
    expect(mockNavigate).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('resuelve y muestra los platos guardados con su contador, foto y restaurante reales', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI, BURGER] });
    await render(<ListScreen />);
    expect(screen.getByText('Pepe Pepperoni Mediana')).toBeTruthy();
    expect(screen.getByText('Cheeseburger Trufada')).toBeTruthy();
    expect(screen.getByText('2 platos')).toBeTruthy();
    expect(screen.getByText('Telepizza')).toBeTruthy();
    expect(screen.getByText('VICIO')).toBeTruthy();
    expect(screen.getByText('18,95 €')).toBeTruthy();
    expect(screen.getByTestId(`dish-photo-${PEPPERONI}`)).toBeTruthy();
  });

  it('ignora ids de favoritos que ya no existen en el catálogo', async () => {
    useFavoritesStore.setState({ saved: ['pizza-margarita', PEPPERONI] });
    await render(<ListScreen />);
    expect(screen.getByText('Pepe Pepperoni Mediana')).toBeTruthy();
    expect(screen.queryByTestId('dish-card-pizza-margarita')).toBeNull();
    expect(screen.getByText('1 plato')).toBeTruthy();
  });

  it('muestra cargando mientras llega el catálogo si hay guardados', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI] });
    useCatalogStore.setState({ status: 'loading', dishes: [], stores: [] });
    await render(<ListScreen />);
    expect(screen.getByTestId('list-loading')).toBeTruthy();
  });

  it('avisa si los guardados no están en las tiendas cercanas', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI] });
    useCatalogStore.setState({ status: 'ready', dishes: [], stores: TEST_RESTAURANTS });
    await render(<ListScreen />);
    expect(screen.getByTestId('list-unavailable')).toBeTruthy();
  });

  it('quita un plato al pulsar su botón de quitar', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI, BURGER] });
    await render(<ListScreen />);
    await fireEvent.press(screen.getByTestId(`dish-remove-${PEPPERONI}`));
    expect(useFavoritesStore.getState().saved).toEqual([BURGER]);
    expect(screen.queryByTestId(`dish-card-${PEPPERONI}`)).toBeNull();
  });

  it('abre el detalle con la foto, el restaurante y el precio reales', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI] });
    await render(<ListScreen />);
    await fireEvent.press(screen.getByTestId(`dish-card-${PEPPERONI}`));
    expect(screen.getByTestId('dish-detail-sheet')).toBeTruthy();
    expect(screen.getByTestId('dish-detail-photo')).toBeTruthy();
    expect(screen.getByTestId('dish-detail-restaurant')).toBeTruthy();
    expect(screen.getByText('Calle Del Príncipe De Vergara 55, 28006 Madrid')).toBeTruthy();
    expect(screen.getByTestId('detail-glovo-logo')).toBeTruthy();
  });

  it('el botón de pedir en el detalle abre la ficha exacta del plato en Glovo', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI] });
    await render(<ListScreen />);
    await fireEvent.press(screen.getByTestId(`dish-card-${PEPPERONI}`));
    await fireEvent.press(screen.getByTestId('dish-detail-order'));
    const dish = TEST_DISHES.find((d) => d.id === PEPPERONI)!;
    expect(openUrlSpy).toHaveBeenCalledWith(dish.productUrl);
  });

  it('permite quitar desde el detalle', async () => {
    useFavoritesStore.setState({ saved: [PEPPERONI] });
    await render(<ListScreen />);
    await fireEvent.press(screen.getByTestId(`dish-card-${PEPPERONI}`));
    await fireEvent.press(screen.getByTestId('dish-detail-remove'));
    expect(useFavoritesStore.getState().saved).toEqual([]);
    expect(screen.queryByTestId('dish-detail-sheet')).toBeNull();
  });
});
