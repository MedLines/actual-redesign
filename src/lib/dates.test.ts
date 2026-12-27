import { describe, expect, it } from 'vitest';

import {
  addDays,
  addMonthsToDay,
  daysBetween,
  daysFrom,
  isDay,
  weekEnd,
  weekStart,
} from './dates';
import {
  addMonths,
  daysInMonth,
  isMonth,
  monthEnd,
  monthsBetween,
  monthsFrom,
  quarterStart,
} from './months';

describe('days', () => {
  it('moves across months, years and clock changes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(daysBetween('2026-03-01', '2026-04-01')).toBe(31);
    expect(daysBetween('2026-12-26', '2026-12-20')).toBe(-6);
    expect(daysFrom('2026-02-27', '2026-03-01')).toHaveLength(3);
  });

  it('takes the last day of a shorter month', () => {
    expect(addMonthsToDay('2026-01-31', 1)).toBe('2026-02-28');
  });

  it('starts the week on the day that was chosen', () => {
    expect(weekStart('2026-12-26')).toBe('2026-12-20');
    expect(weekStart('2026-12-26', 1)).toBe('2026-12-21');
    expect(weekEnd('2026-12-26', 1)).toBe('2026-12-27');
  });

  it('knows which days exist', () => {
    expect(isDay('2028-02-29')).toBe(true);
    expect(isDay('2026-02-29')).toBe(false);
    expect(isDay('2026-2-9')).toBe(false);
  });
});

describe('months', () => {
  it('moves across years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(monthsBetween('2025-11', '2026-02')).toBe(3);
    expect(monthsFrom('2026-11', '2027-01')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
    ]);
    expect(monthsFrom('2027-01', '2026-11')).toEqual([]);
  });

  it('knows where a month and a quarter end', () => {
    expect(monthEnd('2028-02')).toBe('2028-02-29');
    expect(daysInMonth('2026-04')).toBe(30);
    expect(quarterStart('2026-12')).toBe('2026-10');
    expect(isMonth('2026-13')).toBe(false);
  });
});
