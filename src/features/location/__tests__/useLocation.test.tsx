import { act, renderHook } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { Linking } from 'react-native';

import { useLocationStore } from '@/store/locationStore';

import { useCurrentLocation } from '../useLocation';

jest.mock('@/features/glovo/client', () => ({
  reverseGeocode: jest.fn().mockResolvedValue({ title: 'Tres Cantos, Madrid' }),
}));

const mockedLocation = Location as jest.Mocked<typeof Location>;

beforeEach(() => {
  useLocationStore.getState().reset();
  jest.restoreAllMocks();
});

describe('useCurrentLocation', () => {
  it('si el permiso está denegado y iOS no deja preguntar, guarda canAskAgain=false', async () => {
    jest.spyOn(mockedLocation, 'requestForegroundPermissionsAsync').mockResolvedValueOnce({
      status: 'denied',
      canAskAgain: false,
    } as Awaited<ReturnType<typeof Location.requestForegroundPermissionsAsync>>);

    const { result } = await renderHook(() => useCurrentLocation());
    await act(async () => {
      await result.current.resolve();
    });

    const state = useLocationStore.getState();
    expect(state.status).toBe('denied');
    expect(state.canAskAgain).toBe(false);
    expect(result.current.canAskAgain).toBe(false);
  });

  it('con permiso concedido obtiene la posición y geocodifica la zona', async () => {
    jest.spyOn(mockedLocation, 'requestForegroundPermissionsAsync').mockResolvedValueOnce({
      status: 'granted',
      canAskAgain: true,
    } as Awaited<ReturnType<typeof Location.requestForegroundPermissionsAsync>>);
    jest.spyOn(mockedLocation, 'getCurrentPositionAsync').mockResolvedValueOnce({
      coords: { latitude: 40.601, longitude: -3.707 },
    } as Awaited<ReturnType<typeof Location.getCurrentPositionAsync>>);

    const { result } = await renderHook(() => useCurrentLocation());
    await act(async () => {
      await result.current.resolve();
    });

    const state = useLocationStore.getState();
    expect(state.status).toBe('granted');
    expect(state.latitude).toBe(40.601);
    expect(state.longitude).toBe(-3.707);
    expect(state.label).toBe('Tres Cantos, Madrid');
  });

  it('openSettings abre los ajustes de la app', async () => {
    const openSettingsSpy = jest.spyOn(Linking, 'openSettings').mockResolvedValueOnce(undefined);
    const { result } = await renderHook(() => useCurrentLocation());
    result.current.openSettings();
    expect(openSettingsSpy).toHaveBeenCalledTimes(1);
  });
});
