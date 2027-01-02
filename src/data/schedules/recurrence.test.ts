import { describe, expect, it } from 'vitest';

import type { RecurConfig } from '../types';

import {
  datesBetween,
  firstDates,
  nextDateAfter,
  nextDateFrom,
} from './recurrence';

const monthly = (start: string, rest: Partial<RecurConfig> = {}) => ({
  frequency: 'monthly' as const,
  start,
  ...rest,
});

describe('recurrence', () => {
  it('repeats every day, week, month and year', () => {
    const start = '2026-01-05';
    expect(
      firstDates({ frequency: 'daily', interval: 3, start }, start, 3),
    ).toEqual(['2026-01-05', '2026-01-08', '2026-01-11']);
    expect(
      firstDates({ frequency: 'weekly', interval: 2, start }, '2026-02-01', 2),
    ).toEqual(['2026-02-02', '2026-02-16']);
    expect(
      firstDates(monthly(start, { interval: 3 }), '2026-01-06', 2),
    ).toEqual(['2026-04-05', '2026-07-05']);
    expect(firstDates({ frequency: 'yearly', start }, '2026-01-06', 1)).toEqual(
      ['2027-01-05'],
    );
  });

  it('takes the last day of a month that is too short, as Actual does', () => {
    expect(firstDates(monthly('2026-01-31'), '2026-01-31', 4)).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
      '2026-04-30',
    ]);
    expect(
      firstDates({ frequency: 'yearly', start: '2028-02-29' }, '2028-03-01', 1),
    ).toEqual(['2029-02-28']);
  });

  it('follows days of the month and weekdays', () => {
    const config = monthly('2026-12-01', {
      patterns: [
        { type: 'FR', value: 2 },
        { type: 'day', value: -1 },
        { type: 'MO', value: -1 },
      ],
    });
    expect(firstDates(config, '2026-12-01', 3)).toEqual([
      '2026-12-11',
      '2026-12-28',
      '2026-12-31',
    ]);
  });

  it('gives nothing for a weekday that does not exist', () => {
    const config = monthly('2026-12-01', {
      patterns: [{ type: 'MO', value: 6 }],
    });
    expect(nextDateFrom(config, '2026-12-01')).toBeNull();
  });

  it('moves weekends to the working day before or after', () => {
    const saturday = monthly('2026-12-26', { skipWeekend: true });
    expect(
      nextDateFrom({ ...saturday, weekendSolveMode: 'after' }, '2026-12-28'),
    ).toBe('2026-12-28');
    expect(
      nextDateFrom({ ...saturday, weekendSolveMode: 'before' }, '2026-12-26'),
    ).toBe('2026-12-25');
    expect(
      nextDateAfter({ ...saturday, weekendSolveMode: 'before' }, '2026-12-25'),
    ).toBe('2027-01-26');
  });

  it('ends after a number of times or on a date', () => {
    const thrice = monthly('2026-01-10', {
      endMode: 'after_n_occurrences',
      endOccurrences: 3,
    });
    expect(firstDates(thrice, '2026-01-01', 9)).toHaveLength(3);
    expect(nextDateAfter(thrice, '2026-03-10')).toBeNull();
    expect(nextDateFrom(thrice, '2026-08-01')).toBe('2026-03-10');

    const until = monthly('2026-01-10', {
      endMode: 'on_date',
      endDate: '2026-04-10',
    });
    expect(datesBetween(until, '2026-03-01', '2026-12-31')).toEqual([
      '2026-03-10',
      '2026-04-10',
    ]);
  });
});
