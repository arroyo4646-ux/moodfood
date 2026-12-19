import { fireEvent, render, screen } from '@testing-library/react-native';

import { MoodTile } from '../MoodTile';
import { SelectChip } from '../SelectChip';

describe('SelectChip', () => {
  it('muestra el label y lanza onPress', async () => {
    const onPress = jest.fn();
    await render(<SelectChip label="Comida" leading="🍽️" selected onPress={onPress} />);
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
});

describe('MoodTile', () => {
  it('muestra emoji, label y lanza onPress', async () => {
    const onPress = jest.fn();
    await render(<MoodTile label="Feliz" emoji="😄" selected onPress={onPress} />);
    expect(screen.getByText('Feliz')).toBeTruthy();
    expect(screen.getByText('😄')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Feliz'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
