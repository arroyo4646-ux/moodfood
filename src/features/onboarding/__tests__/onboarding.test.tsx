/// <reference types="jest" />
import { fireEvent, render, screen } from '@testing-library/react-native';

import { DIETS, DELIVERY_APPS } from '@/domain/catalogData';
import { usePreferencesStore } from '@/store/preferencesStore';

import DeliveryScreen from '../../../app/(onboarding)/delivery';
import DietsScreen from '../../../app/(onboarding)/diets';
import WelcomeScreen from '../../../app/(onboarding)/welcome';
import { DietCard } from '../DietCard';
import { DeliveryTile } from '../DeliveryTile';
import { ProgressBar } from '../ProgressBar';

// Reanimated corre en el hilo nativo: en Jest usamos un mock ligero de su API.
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View, Text, ScrollView } = require('react-native');

  const AnimatedView = React.forwardRef((props: object, ref: unknown) =>
    React.createElement(View, { ...props, ref }),
  );
  AnimatedView.displayName = 'Animated.View';
  const AnimatedText = React.forwardRef((props: object, ref: unknown) =>
    React.createElement(Text, { ...props, ref }),
  );
  AnimatedText.displayName = 'Animated.Text';
  const AnimatedScrollView = React.forwardRef((props: object, ref: unknown) =>
    React.createElement(ScrollView, { ...props, ref }),
  );
  AnimatedScrollView.displayName = 'Animated.ScrollView';

  const usePersistent = (init: number) => {
    const ref = React.useRef(null);
    if (ref.current === null) ref.current = { value: init };
    return ref.current;
  };

  return {
    __esModule: true,
    default: {
      View: AnimatedView,
      Text: AnimatedText,
      ScrollView: AnimatedScrollView,
      createAnimatedComponent: (c: unknown) => c,
    },
    useSharedValue: (init: number) => usePersistent(init),
    useDerivedValue: (fn: () => number) => usePersistent(fn()),
    useAnimatedStyle: (fn: () => object) => fn(),
    useReducedMotion: () => false,
    withTiming: (v: number) => v,
    withSpring: (v: number) => v,
    withSequence: () => 0,
    withDelay: (_ms: number, v: number) => v,
    withRepeat: (v: number) => v,
    cancelAnimation: () => {},
    runOnUI: (fn: unknown) => fn,
    runOnJS: (fn: unknown) => fn,
    Easing: { in: (f: unknown) => f, out: (f: unknown) => f, inOut: (f: unknown) => f, linear: (f: unknown) => f },
  };
});

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

beforeEach(() => {
  usePreferencesStore.getState().reset();
  Object.values(mockRouter).forEach((f) => (f as jest.Mock).mockClear());
});

describe('DietCard', () => {
  it('renderiza etiqueta, estado y llama a onPress con el id', async () => {
    const onPress = jest.fn();
    await render(<DietCard diet={DIETS[1]} index={0} active={false} onPress={onPress} />);
    const card = screen.getByTestId('diet-card-vegetariano');
    expect(screen.getByText('Vegetariano')).toBeTruthy();
    expect(card.props.accessibilityState).toEqual({ checked: false });
    await fireEvent.press(card);
    expect(onPress).toHaveBeenCalledWith('vegetariano');
  });

  it('refleja el estado activo', async () => {
    await render(<DietCard diet={DIETS[2]} index={1} active onPress={jest.fn()} />);
    expect(screen.getByTestId('diet-card-vegano').props.accessibilityState).toEqual({ checked: true });
  });
});

describe('DeliveryTile', () => {
  it('renderiza Glovo con su logo real y llama a onPress con el id', async () => {
    const onPress = jest.fn();
    await render(<DeliveryTile app={DELIVERY_APPS[0]} index={0} active={false} onPress={onPress} />);
    const tile = screen.getByTestId('delivery-tile-glovo');
    expect(screen.getByText('Glovo')).toBeTruthy();
    expect(screen.getByTestId('delivery-tile-glovo-logo')).toBeTruthy();
    expect(screen.queryByText('J')).toBeNull();
    expect(tile.props.accessibilityState).toEqual({ checked: false });
    await fireEvent.press(tile);
    expect(onPress).toHaveBeenCalledWith('glovo');
  });
});

describe('ProgressBar', () => {
  it('expone el paso actual', async () => {
    await render(<ProgressBar step={2} total={2} />);
    expect(screen.getByTestId('progress-bar').props.accessibilityValue).toEqual({
      min: 0,
      max: 2,
      now: 2,
    });
    expect(screen.getByTestId('progress-segment-1')).toBeTruthy();
    expect(screen.getByTestId('progress-segment-2')).toBeTruthy();
  });
});

describe('WelcomeScreen', () => {
  it('presenta la app y navega a dietas', async () => {
    await render(<WelcomeScreen />);
    expect(screen.getByText('¿Qué te apetece hoy?')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('welcome-start'));
    expect(mockRouter.push).toHaveBeenCalledWith('/(onboarding)/diets');
  });
});

describe('DietsScreen', () => {
  it('Continuar navega a delivery y guarda la selección', async () => {
    await render(<DietsScreen />);
    expect(screen.getByTestId('continue-button').props.accessibilityState.disabled).toBeFalsy();

    await fireEvent.press(screen.getByTestId('diet-card-vegano'));
    expect(usePreferencesStore.getState().diets).toEqual(['vegano']);
    expect(screen.getByText('1 restricción')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('continue-button'));
    expect(mockRouter.push).toHaveBeenCalledWith('/(onboarding)/delivery');
  });

  it('Sin restricciones es la opción por defecto', async () => {
    await render(<DietsScreen />);
    expect(screen.getByTestId('diet-card-ninguna').props.accessibilityState).toEqual({ checked: true });
    expect(usePreferencesStore.getState().diets).toEqual(['ninguna']);
  });
});

describe('DeliveryScreen', () => {
  it('completa el onboarding y abre el inicio', async () => {
    await render(<DeliveryScreen />);
    expect(screen.getByText('¿Dónde pides?')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('continue-button'));
    expect(usePreferencesStore.getState().onboarded).toBe(true);
    expect(mockRouter.replace).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('permite activar y desactivar Glovo', async () => {
    await render(<DeliveryScreen />);
    expect(usePreferencesStore.getState().deliveryApps).toEqual(['glovo']);
    expect(screen.getByText('Glovo activado')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('delivery-tile-glovo'));
    expect(usePreferencesStore.getState().deliveryApps).toEqual([]);
    expect(screen.getByText('Sin app')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('delivery-tile-glovo'));
    expect(usePreferencesStore.getState().deliveryApps).toEqual(['glovo']);
  });
});
