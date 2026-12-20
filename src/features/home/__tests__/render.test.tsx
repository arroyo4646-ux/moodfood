import { fireEvent, render, screen } from '@testing-library/react-native';

import { SelectChip } from '../SelectChip';

describe('SelectChip', () => {
  it('muestra el label y lanza onPress', async () => {
    const onPress = jest.fn();
    await render(<SelectChip label="Comida" icon="utensils" selected onPress={onPress} />);
    expect(screen.getByText('Comida')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Comida' });
    expect(button).toBeTruthy();
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('expone el estado seleccionado como accesible', async () => {
    await render(<SelectChip label="Cena" selected={false} onPress={jest.fn()} />);
    const button = screen.getByRole('button', { name: 'Cena' });
    expect(button.props.accessibilityState).toEqual({ selected: false });
  });

  it('no usa emojis: el icono es de línea', async () => {
    await render(<SelectChip label="Feliz" icon="smile" selected onPress={jest.fn()} />);
    expect(screen.queryByText('😄')).toBeNull();
    expect(screen.getByText('Feliz')).toBeTruthy();
  });
});

describe('SelectChip con símbolo', () => {
  it('muestra el símbolo de presupuesto junto al label', async () => {
    await render(<SelectChip label="Normal" leading="$$" selected={false} onPress={jest.fn()} />);
    expect(screen.getByText('$$')).toBeTruthy();
    expect(screen.getByText('Normal')).toBeTruthy();
  });
});