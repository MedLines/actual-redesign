import { describe, expect, it } from 'vitest';

import type { TimeFrameMode } from '../types';

import { defaultCustomReport } from './defaultCustomReport';
import { daysOfInterval, intervalOf, intervalsIn } from './intervals';
import { resolveReportDates } from './reportDates';
import { resolveTimeFrame, toDays } from './timeFrame';

const today = '2026-12-26';

describe('resolveTimeFrame', () => {
  it('shows six months unless set', () => {
    expect(resolveTimeFrame(undefined, { today })).toEqual({
      start: '2026-07',
      end: '2026-12',
    });
  });

  it('keeps the width of a window that slides', () => {
    const mode = 'sliding-window';
    expect(
      resolveTimeFrame({ start: '2026-01', end: '2026-03', mode }, { today }),
    ).toEqual({ start: '2026-10', end: '2026-12' });
    expect(
      resolveTimeFrame(
        { start: '2026-01-01', end: '2026-01-08', mode },
        { today },
      ),
    ).toEqual({ start: '2026-12-19', end: today });
  });

  it.each<[TimeFrameMode, string, string]>([
    ['static', '2026-02', '2026-04'],
    ['full', '2026-02', '2027-01'],
    ['lastMonth', '2026-11', '2026-11'],
    ['lastYear', '2025-01', '2025-12'],
    ['yearToDate', '2026-01', '2026-12'],
    ['priorYearToDate', '2025-01-01', '2025-12-26'],
    ['currentQuarter', '2026-10', '2026-12'],
    ['previousQuarter', '2026-07', '2026-09'],
  ])('resolves %s', (mode, start, end) => {
    const known = { today, latestTransaction: '2027-01-03' };
    expect(
      resolveTimeFrame({ start: '2026-02', end: '2026-04', mode }, known),
    ).toEqual({ start, end });
  });

  it('turns months into days', () => {
    expect(toDays({ start: '2026-02', end: '2026-02' })).toEqual({
      start: '2026-02-01',
      end: '2026-02-28',
    });
  });
});

describe('intervals', () => {
  const period = { start: '2026-11-20', end: '2027-01-03' };

  it.each([
    ['Weekly', 8, '2026-11-15', '2027-01-03'],
    ['Monthly', 3, '2026-11', '2027-01'],
    ['Quarterly', 2, '2026-10', '2027-01'],
    ['Yearly', 2, '2026', '2027'],
  ] as const)('cuts days into %s', (interval, count, first, last) => {
    const names = intervalsIn(period, interval, 0);
    expect(names).toHaveLength(count);
    expect([names[0], names.at(-1)]).toEqual([first, last]);
    expect(names.at(-1)).toBe(intervalOf(period.end, interval, 0));
  });

  it('gives the days of an interval', () => {
    expect(daysOfInterval('2026-10', 'Quarterly', 0)).toEqual({
      start: '2026-10-01',
      end: '2026-12-31',
    });
  });
});

describe('resolveReportDates', () => {
  const context = {
    today,
    firstDayOfWeek: 1,
    earliestTransaction: '2026-03-10',
    latestTransaction: '2026-12-24',
  } as const;
  const resolve = (changes: Partial<typeof defaultCustomReport>) =>
    resolveReportDates({ ...defaultCustomReport, ...changes }, context);

  it('adds the current month to the last six when it is included', () => {
    const dateRange = 'Last 6 months';
    const start = '2026-06-01';
    expect(resolve({ dateRange })).toEqual({ start, end: '2026-12-31' });
    expect(resolve({ dateRange, includeCurrentInterval: false })).toEqual({
      start,
      end: '2026-11-30',
    });
  });

  it('starts a new report with six months, this one among them', () => {
    expect(resolve({})).toEqual({ start: '2026-07-01', end: '2026-12-31' });
  });

  it('starts no earlier than the budget', () => {
    expect(resolve({ dateRange: 'Year to date', interval: 'Daily' })).toEqual({
      start: '2026-03-10',
      end: today,
    });
  });

  it('follows the first day of the week', () => {
    const interval = 'Weekly';
    expect(resolve({ dateRange: 'This week', interval })).toEqual({
      start: '2026-12-21',
      end: '2026-12-27',
    });
  });

  it('keeps fixed dates, in whole months', () => {
    expect(
      resolve({
        isDateStatic: true,
        startDate: '2026-04-12',
        endDate: '2026-05-03',
      }),
    ).toEqual({ start: '2026-04-01', end: '2026-05-31' });
  });
});
