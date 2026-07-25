export type CalendarViewMode = 'day' | 'week' | 'month';

function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function startOfWeek(date: Date): Date {
  const result = startOfDay(date);
  const dayIndex = (result.getDay() + 6) % 7; // Monday = 0
  result.setDate(result.getDate() - dayIndex);
  return result;
}

export function dateKey(date: Date): string {
  return startOfDay(date).toISOString().slice(0, 10);
}

// Days to render for a given view, always starting on a Monday for week/month
// (month renders a full 6-week grid so weeks stay aligned).
export function getVisibleDays(anchor: Date, mode: CalendarViewMode): Date[] {
  if (mode === 'day') {
    return [startOfDay(anchor)];
  }

  if (mode === 'week') {
    const start = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = startOfWeek(firstOfMonth);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function shiftAnchor(anchor: Date, mode: CalendarViewMode, direction: 1 | -1): Date {
  if (mode === 'day') return addDays(anchor, direction);
  if (mode === 'week') return addDays(anchor, direction * 7);
  return new Date(anchor.getFullYear(), anchor.getMonth() + direction, 1);
}

export function rangeForView(anchor: Date, mode: CalendarViewMode): { from: Date; to: Date } {
  const days = getVisibleDays(anchor, mode);
  const from = days[0]!;
  const to = addDays(days[days.length - 1]!, 1);
  return { from, to };
}

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
export function weekdayLabel(date: Date): string {
  return WEEKDAY_LABELS[(date.getDay() + 6) % 7]!;
}

const MONTH_LABELS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];
export function monthLabel(date: Date): string {
  return `${MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}`;
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
}

export function isToday(date: Date): boolean {
  return dateKey(date) === dateKey(new Date());
}

// Moves a schedule to a new day while keeping its original time-of-day.
export function withDateKeepingTime(original: Date, newDay: Date): Date {
  const result = new Date(newDay);
  result.setHours(original.getHours(), original.getMinutes(), original.getSeconds(), 0);
  return result;
}
