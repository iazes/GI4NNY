// Dates the way he says them. Intl with it-IT, Europe/Rome unless the device says otherwise.

const dayLong = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
const dayShort = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric' });
const dayNumeric = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
const time = new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit' });

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();
export const daysBetween = (from: Date, to: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);

/** "Lunedì 14 dicembre" */
export const formatDayLong = (d: Date) => capitalize(dayLong.format(d));
/** "giovedì 18" */
export const formatDayShort = (d: Date) => dayShort.format(d);
/** "14/12/2026" */
export const formatNumeric = (d: Date) => dayNumeric.format(d);
/** "09:30" */
export const formatTime = (d: Date) => time.format(d);

/** "oggi", "domani", "ieri", else "giovedì 18" */
export function formatRelativeDay(d: Date, now: Date): string {
  const diff = daysBetween(now, d);
  if (diff === 0) return 'oggi';
  if (diff === 1) return 'domani';
  if (diff === -1) return 'ieri';
  return formatDayShort(d);
}
