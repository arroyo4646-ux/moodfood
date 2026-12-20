/// <reference types="jest" />
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { getDishUrl } from '@/features/links/openDelivery';
import { useCatalogStore } from '@/store/catalogStore';
import { useLocationStore } from '@/store/locationStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { TEST_DISHES, TEST_RESTAURANTS } from '@/test/fixtures';

import HomeScreen from '../../../app/(tabs)/home';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Reanimated corre en el hilo nativo: mock ligero de su API (con .get()/.set() de v4).
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (c: unknown) => c },
    useSharedValue: (initial: number) => {
      const sv = {
        value: initial,
        get: () => sv.value,
        set: (v: number) => {
          sv.value = v;
        },
      };
      return sv;
    },
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    withSpring: (v: number) => v,
    withTiming: (v: number) => v,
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
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
}));

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { LinearGradient: (props: object) => React.createElement(View, props) };
});

jest.mock('@/features/glovo/client', () => ({
  reverseGeocode: jest.fn().mockResolvedValue(null),
}));

// Determinismo: la home siempre prueba como si fuera de cena.
jest.mock('@/features/home/greeting', () => ({
  ...jest.requireActual('@/features/home/greeting'),
  mealNow: () => 'cena',
}));

const USER = { latitude: 40.4168, longitude: -3.7038 };
const ORIGINAL_LOAD_FOR = useCatalogStore.getState().loadFor;

function cardDishIds(): string[] {
  return screen
    .getAllByTestId(/^hand-card-/)
    .map((el) => String(el.props.testID).replace('hand-card-', ''));
}

beforeEach(() => {
  usePreferencesStore.getState().reset();
  useLocationStore.setState({
    status: 'granted',
    latitude: USER.latitude,
    longitude: USER.longitude,
    label: 'Centro, Madrid',
    canAskAgain: true,
    hydrated: true,
  });
  useCatalogStore.setState({
    loadFor: ORIGINAL_LOAD_FOR,
    status: 'ready',
    error: null,
    stores: TEST_RESTAURANTS,
    dishes: TEST_DISHES,
    nearestKm: 0.3,
    version: 'test',
    loadedFor: '40.4168,-3.7038',
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Home · la mano de 3', () => {
  it('enseña una mano de hasta 3 platos reales, sin "Otra", "Guardar" ni "Mi lista"', async () => {
    await render(<HomeScreen />);

    const ids = cardDishIds();
    expect(ids.length).toBe(3);
    expect(new Set(ids).size).toBe(3);

    // Platos reales del catálogo y compatibles con la comida actual.
    for (const id of ids) {
      const dish = TEST_DISHES.find((d) => d.id === id)!;
      expect(dish.mealTypes).toContain('cena');
      expect(screen.getByText(dish.name)).toBeTruthy();
    }

    // El titular avisa de que el primero es la mejor apuesta.
    expect(screen.getByText(/el 1.º es la mejor apuesta/)).toBeTruthy();

    // Sin reroll infinito, sin favoritos y sin lista.
    expect(screen.queryByText('Otra')).toBeNull();
    expect(screen.queryByText('Guardar')).toBeNull();
    expect(screen.queryByText('Mi lista')).toBeNull();
    expect(screen.queryByTestId('reroll-button')).toBeNull();
    expect(screen.queryByTestId('save-button')).toBeNull();
    expect(screen.queryByTestId('tab-list')).toBeNull();

    // CTA directo a Glovo en cada carta + nota de confianza.
    expect(screen.getAllByText('Pedir en Glovo')).toHaveLength(3);
    expect(screen.getByTestId('glovo-note')).toBeTruthy();
  });

  it('pedir abre la ficha exacta del plato (productUrl) en Glovo', async () => {
    const pepperoni = TEST_DISHES.find((d) => d.id === 'telepizza-pepe-pepperoni')!;
    const telepizza = TEST_RESTAURANTS.find((r) => r.id === 'telepizza-madrid')!;
    useCatalogStore.setState({ stores: [telepizza], dishes: [pepperoni] });

    const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await render(<HomeScreen />);

    expect(cardDishIds()).toEqual(['telepizza-pepe-pepperoni']);
    await fireEvent.press(screen.getByTestId('hand-order-telepizza-pepe-pepperoni'));

    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledWith(pepperoni.productUrl);
    expect(openSpy).toHaveBeenCalledWith(getDishUrl('telepizza-pepe-pepperoni'));
  });

  it('"Otra mano" solo aparece en la última carta y reparte una mano nueva sin repetir', async () => {
    await render(<HomeScreen />);

    const first = cardDishIds();
    expect(screen.queryByTestId('deal-button')).toBeNull();
    expect(screen.getByTestId('hand-swipe-hint')).toBeTruthy();
    expect(screen.getByTestId('hand-dots').props.accessibilityLabel).toBe('Carta 1 de 3');

    // Se salta a la última carta con los puntos de progreso.
    await fireEvent.press(screen.getByTestId('hand-dot-2'));
    expect(screen.getByTestId('hand-dots').props.accessibilityLabel).toBe('Carta 3 de 3');
    expect(screen.getByTestId('deal-button')).toBeTruthy();
    expect(screen.queryByTestId('hand-swipe-hint')).toBeNull();

    await fireEvent.press(screen.getByTestId('deal-button'));

    // Mano nueva: otros platos y vuelta a la primera carta.
    const second = cardDishIds();
    expect(second).toHaveLength(3);
    for (const id of second) expect(first).not.toContain(id);
    expect(screen.queryByTestId('deal-button')).toBeNull();
    expect(screen.getByTestId('hand-dots').props.accessibilityLabel).toBe('Carta 1 de 3');
    expect(screen.getByTestId('hand-swipe-hint')).toBeTruthy();
  });

  it('si iOS ya no deja preguntar, pide activar la ubicación en Ajustes y no enseña cartas', async () => {
    useLocationStore.setState({ status: 'denied', canAskAgain: false, latitude: null, longitude: null });
    const openSettingsSpy = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);

    await render(<HomeScreen />);

    expect(screen.getByTestId('state-location-settings')).toBeTruthy();
    expect(screen.getByText(/Activa la ubicación en Ajustes/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('state-location-settings-action'));
    expect(openSettingsSpy).toHaveBeenCalled();

    // Sin ubicación nunca se cae a tiendas lejanas: no hay cartas.
    expect(screen.queryAllByTestId(/^hand-card-/)).toHaveLength(0);
  });

  it('muestra el error del catálogo y permite reintentar', async () => {
    const loadSpy = jest.fn().mockResolvedValue(undefined);
    useCatalogStore.setState({
      loadFor: loadSpy,
      status: 'error',
      error: 'Sin conexión con el catálogo cercano.',
      stores: [],
      dishes: [],
    });

    await render(<HomeScreen />);

    expect(screen.getByTestId('state-catalog-error')).toBeTruthy();
    expect(screen.getAllByText('Sin conexión con el catálogo cercano.').length).toBeGreaterThan(0);

    await fireEvent.press(screen.getByTestId('state-catalog-error-action'));
    expect(loadSpy).toHaveBeenCalledWith(USER, { force: true });
  });

  it('avisa cuando no hay tiendas cerca y dice la distancia a la más cercana', async () => {
    useCatalogStore.setState({ stores: [], dishes: [], nearestKm: 12.34 });

    await render(<HomeScreen />);

    expect(screen.getByTestId('state-no-stores')).toBeTruthy();
    expect(screen.getAllByText(/12,3 km/).length).toBeGreaterThan(0);
  });

  it('cambiar el ánimo recalcula la mano', async () => {
    await render(<HomeScreen />);
    expect(cardDishIds()).toHaveLength(3);

    await fireEvent.press(screen.getByTestId('mood-cansado'));

    expect(screen.getByTestId('mood-cansado').props.accessibilityState.selected).toBe(true);
    // Cena + cansado deja platos reconfortantes: la mano no se queda vacía.
    expect(cardDishIds().length).toBeGreaterThan(0);
  });

  it('la hoja de ajustes cambia comida y restricciones y recalcula la mano al momento', async () => {
    await render(<HomeScreen />);

    await fireEvent.press(screen.getByTestId('tune-button'));
    expect(screen.getByTestId('tune-sheet')).toBeTruthy();

    // Restricción vegana: solo quedan platos veganos.
    await fireEvent.press(screen.getByTestId('tune-diet-vegano'));
    expect(usePreferencesStore.getState().diets).toEqual(['vegano']);
    const ids = cardDishIds();
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(TEST_DISHES.find((d) => d.id === id)!.vegan).toBe(true);
    }

    // Desayuno + vegano: no hay plato → "Sin resultados" con acción de ajustar.
    await fireEvent.press(screen.getByTestId('tune-meal-desayuno'));
    expect(screen.getByTestId('state-empty')).toBeTruthy();

    // Se quita la restricción: la mano vuelve.
    await fireEvent.press(screen.getByTestId('tune-diet-ninguna'));
    expect(usePreferencesStore.getState().diets).toEqual(['ninguna']);
    expect(cardDishIds().length).toBeGreaterThan(0);

    await fireEvent.press(screen.getByTestId('tune-done'));
  });
});