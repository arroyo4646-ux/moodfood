import { greetingForHour, greetingNow, mealForHour, mealNow } from '../greeting';

describe('greeting', () => {
  it('saluda según la hora', () => {
    expect(greetingForHour(6)).toBe('Buenos días');
    expect(greetingForHour(11)).toBe('Buenos días');
    expect(greetingForHour(12)).toBe('Buenas tardes');
    expect(greetingForHour(19)).toBe('Buenas tardes');
    expect(greetingForHour(20)).toBe('Buenas noches');
    expect(greetingForHour(23)).toBe('Buenas noches');
    expect(greetingForHour(0)).toBe('Buenas noches');
    expect(greetingForHour(5)).toBe('Buenas noches');
  });

  it('usa la hora del instante dado', () => {
    expect(greetingNow(new Date(2026, 0, 1, 9, 30))).toBe('Buenos días');
    expect(greetingNow(new Date(2026, 0, 1, 22, 15))).toBe('Buenas noches');
  });
});

describe('mealForHour', () => {
  it('elige la comida que toca sin preguntar', () => {
    expect(mealForHour(5)).toBe('desayuno');
    expect(mealForHour(10)).toBe('desayuno');
    expect(mealForHour(11)).toBe('comida');
    expect(mealForHour(15)).toBe('comida');
    expect(mealForHour(16)).toBe('merienda');
    expect(mealForHour(19)).toBe('merienda');
    expect(mealForHour(20)).toBe('cena');
    expect(mealForHour(23)).toBe('cena');
    expect(mealForHour(0)).toBe('cena');
    expect(mealForHour(4)).toBe('cena');
  });

  it('usa la hora del instante dado', () => {
    expect(mealNow(new Date(2026, 0, 1, 9, 30))).toBe('desayuno');
    expect(mealNow(new Date(2026, 0, 1, 22, 15))).toBe('cena');
  });
});
