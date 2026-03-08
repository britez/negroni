/**
 * Returns a time-sensitive greeting using the first name of the user.
 *
 * 06:00 – 11:59 → "Buenos días, {firstName} 👋"
 * 12:00 – 18:59 → "Buenas tardes, {firstName} 👋"
 * 19:00 – 05:59 → "Buenas noches, {firstName} 👋"
 */
export function getGreeting(fullName: string, now: Date = new Date()): string {
  const firstName = fullName.trim().split(/\s+/)[0] ?? fullName
  const hour = now.getHours()

  if (hour >= 6 && hour < 12) return `Buenos días, ${firstName} 👋`
  if (hour >= 12 && hour < 19) return `Buenas tardes, ${firstName} 👋`
  return `Buenas noches, ${firstName} 👋`
}

/**
 * Returns the current date formatted as a long Spanish string.
 * Example: "lunes, 9 de marzo de 2026"
 */
export function formatTodayLong(now: Date = new Date()): string {
  return now.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}
