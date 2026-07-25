import { nextOccurrenceDate } from './recurrence.util';

describe('nextOccurrenceDate', () => {
  it('adds one day for DAILY', () => {
    const result = nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'DAILY');
    expect(result?.toISOString()).toBe('2026-03-11T14:30:00.000Z');
  });

  it('adds seven days for WEEKLY', () => {
    const result = nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'WEEKLY');
    expect(result?.toISOString()).toBe('2026-03-17T14:30:00.000Z');
  });

  it('adds one month for MONTHLY, keeping the day and time-of-day', () => {
    const result = nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'MONTHLY');
    expect(result?.getMonth()).toBe(3); // April (0-indexed)
    expect(result?.getDate()).toBe(10);
    expect(result?.getHours()).toBe(new Date('2026-03-10T14:30:00.000Z').getHours());
  });

  it('clamps MONTHLY to the shorter target month instead of overflowing', () => {
    // Jan 31 + 1 month must land on Feb 28 (2026 is not a leap year), not Mar 3.
    const result = nextOccurrenceDate(new Date('2026-01-31T09:00:00.000Z'), 'MONTHLY');
    expect(result?.getMonth()).toBe(1); // February
    expect(result?.getDate()).toBe(28);
  });

  it('adds the configured interval for a valid CUSTOM rule', () => {
    const result = nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'CUSTOM', '3');
    expect(result?.toISOString()).toBe('2026-03-13T14:30:00.000Z');
  });

  it('stops the series for a missing or invalid CUSTOM rule', () => {
    expect(nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'CUSTOM', undefined)).toBeNull();
    expect(nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'CUSTOM', 'not-a-number')).toBeNull();
    expect(nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'CUSTOM', '0')).toBeNull();
    expect(nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'CUSTOM', '-2')).toBeNull();
  });

  it('returns null for NONE', () => {
    expect(nextOccurrenceDate(new Date('2026-03-10T14:30:00.000Z'), 'NONE')).toBeNull();
  });
});
