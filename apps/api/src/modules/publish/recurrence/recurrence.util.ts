import type { RecurrenceFrequency } from '@app/database';

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Adds whole months while clamping the day-of-month to the target month's
// length, instead of letting JS Date roll overflow into the following month
// (e.g. Jan 31 + 1 month would silently become Mar 3 without this).
function addMonthsClamped(date: Date, months: number): Date {
  const originalDay = date.getDate();
  const firstOfTargetMonth = new Date(date);
  firstOfTargetMonth.setDate(1);
  firstOfTargetMonth.setMonth(firstOfTargetMonth.getMonth() + months);

  const daysInTargetMonth = new Date(
    firstOfTargetMonth.getFullYear(),
    firstOfTargetMonth.getMonth() + 1,
    0,
  ).getDate();

  const result = new Date(firstOfTargetMonth);
  result.setDate(Math.min(originalDay, daysInTargetMonth));
  result.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
  return result;
}

// CUSTOM stores a plain integer number-of-days interval as a string in
// recurrenceRule (e.g. "3" = every 3 days) — deliberately simple rather than
// a full RRULE grammar, since the composer only offers day-interval input.
function parseCustomIntervalDays(rule: string | null | undefined): number | null {
  const parsed = rule ? Number.parseInt(rule, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

// Returns null when the series has no further occurrence — either because
// the frequency is NONE, or a CUSTOM rule is missing/invalid. Callers should
// treat null as "stop the recurring series" rather than throw, since a
// malformed rule shouldn't crash a background publish job.
export function nextOccurrenceDate(
  from: Date,
  frequency: RecurrenceFrequency,
  rule?: string | null,
): Date | null {
  switch (frequency) {
    case 'DAILY':
      return addDays(from, 1);
    case 'WEEKLY':
      return addDays(from, 7);
    case 'MONTHLY':
      return addMonthsClamped(from, 1);
    case 'CUSTOM': {
      const intervalDays = parseCustomIntervalDays(rule);
      return intervalDays ? addDays(from, intervalDays) : null;
    }
    case 'NONE':
    default:
      return null;
  }
}
