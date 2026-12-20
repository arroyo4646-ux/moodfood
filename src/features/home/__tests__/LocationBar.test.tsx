import { fireEvent, render, screen } from '@testing-library/react-native';

import { LocationBar } from '../LocationBar';

describe('LocationBar', () => {
  it('si iOS ya no puede volver a preguntar, el botón abre Ajustes', async () => {
    const onRequest = jest.fn();
    const onOpenSettings = jest.fn();
    await render(
      <LocationBar
        status="denied"
        label={null}
        canAskAgain={false}
        onRequest={onRequest}
        onOpenSettings={onOpenSettings}
      />,
    );
    expect(screen.getByText(/Abrir Ajustes/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('location-bar-cta'));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
    expect(onRequest).not.toHaveBeenCalled();
  });

  it('si se puede volver a preguntar, reintenta el permiso', async () => {
    const onRequest = jest.fn();
    const onOpenSettings = jest.fn();
    await render(
      <LocationBar
        status="denied"
        label={null}
        canAskAgain
        onRequest={onRequest}
        onOpenSettings={onOpenSettings}
      />,
    );
    await fireEvent.press(screen.getByTestId('location-bar-cta'));
    expect(onRequest).toHaveBeenCalledTimes(1);
    expect(onOpenSettings).not.toHaveBeenCalled();
  });

  it('mientras pide permiso muestra aviso y no lanza otra petición', async () => {
    const onRequest = jest.fn();
    await render(
      <LocationBar
        status="requesting"
        label={null}
        canAskAgain={null}
        onRequest={onRequest}
        onOpenSettings={jest.fn()}
      />,
    );
    expect(screen.getByText(/Pidiendo permiso/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('location-bar-cta'));
    expect(onRequest).not.toHaveBeenCalled();
  });

  it('muestra la zona cuando ya hay ubicación', async () => {
    await render(
      <LocationBar
        status="granted"
        label="Tres Cantos, Madrid"
        canAskAgain
        onRequest={jest.fn()}
        onOpenSettings={jest.fn()}
      />,
    );
    expect(screen.getByText('Tres Cantos, Madrid')).toBeTruthy();
  });
});
