import { greetingForHour, greetingNow } from '../greeting';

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
