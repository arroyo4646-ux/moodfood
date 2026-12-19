import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { useFavoritesStore } from '@/store/favoritesStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useThemeStore } from '@/store/themeStore';

import { ProfileScreen } from '../ProfileScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (c: unknown) => c },
    useSharedValue: (initial: number) => {
      const ref = React.useRef(null);
      if (ref.current === null) ref.current = { value: initial };
      return ref.current;
    },
    useAnimatedStyle: () => ({}),
    withSpring: (toValue: number) => toValue,
  };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'light' },
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { version: '1.0.0' } },
}));

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  router: { replace: (...a: unknown[]) => mockReplace(...a) },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

beforeEach(() => {
  mockReplace.mockClear();
  usePreferencesStore.setState({
    diets: ['ninguna'],
    deliveryApps: ['glovo'],
    budget: 'medio',
  });
  useFavoritesStore.setState({ saved: ['pizza-margarita'] });
  useThemeStore.getState().setAppearance('system');
});

describe('ProfileScreen', () => {
  it('alterna restricciones con toggleDiet', async () => {
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByTestId('diet-vegetariano'));
    expect(usePreferencesStore.getState().diets).toEqual(['vegetariano']);
    expect(screen.getByTestId('diet-vegetariano').props.accessibilityState.checked).toBe(true);
  });

  it('cambia el presupuesto con setBudget', async () => {
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByTestId('budget-caro'));
    expect(usePreferencesStore.getState().budget).toBe('caro');
  });

  it('alterna la app de delivery (solo Glovo) con toggleDeliveryApp', async () => {
    await render(<ProfileScreen />);
    expect(screen.getByTestId('app-glovo').props.accessibilityState.checked).toBe(true);
    await fireEvent.press(screen.getByTestId('app-glovo'));
    expect(usePreferencesStore.getState().deliveryApps).toEqual([]);
    await fireEvent.press(screen.getByTestId('app-glovo'));
    expect(usePreferencesStore.getState().deliveryApps).toEqual(['glovo']);
  });

  it('cambia la apariencia', async () => {
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByTestId('appearance-dark'));
    expect(useThemeStore.getState().appearance).toBe('dark');
    expect(screen.getByTestId('appearance-dark').props.accessibilityState.selected).toBe(true);
  });

  it('Empezar de nuevo confirma y resetea preferencias y favoritos', async () => {
    const spy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByTestId('setting-reset'));
    const buttons = spy.mock.calls[0][2] as { text: string; onPress?: () => void }[];
    buttons.find((b) => b.text === 'Restablecer')!.onPress!();
    expect(usePreferencesStore.getState().diets).toEqual(['ninguna']);
    expect(useFavoritesStore.getState().saved).toEqual([]);
    spy.mockRestore();
  });

  it('Rehacer el onboarding resetea y redirige al índice', async () => {
    const spy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByTestId('setting-onboarding'));
    const buttons = spy.mock.calls[0][2] as { text: string; onPress?: () => void }[];
    buttons.find((b) => b.text === 'Continuar')!.onPress!();
    expect(mockReplace).toHaveBeenCalledWith('/');
    spy.mockRestore();
  });

  it('muestra la versión en Acerca de', async () => {
    await render(<ProfileScreen />);
    expect(screen.getByText('v1.0.0')).toBeTruthy();
  });
});
