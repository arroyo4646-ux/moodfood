/** Saludo en español según la hora local (0–23). */
export function greetingForHour(hour: number): string {
  if (hour >= 6 && hour < 12) return 'Buenos días';
  if (hour >= 12 && hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

/** Saludo según la hora de un instante dado (por defecto, ahora). */
export function greetingNow(now: Date = new Date()): string {
  return greetingForHour(now.getHours());
}
