import type { ReportInterval } from '../types';

import type { Period } from './timeFrame';

import { daysFrom, weekEnd, type Weekday, weekStart } from '@/lib/dates';
import {
  addMonths,
  monthEnd,
  monthOf,
  monthsFrom,
  monthStart,
  quarterStart,
  yearOf,
} from '@/lib/months';

/**
 * The name of the interval a day is in: the day, the first day of the week, the
 * month, the first month of the quarter, or the year.
 */
export function intervalOf(
  day: string,
  interval: ReportInterval,
  firstDayOfWeek: Weekday,
): string {
  switch (interval) {
    case 'Daily':
      return day;
    case 'Weekly':
      return weekStart(day, firstDayOfWeek);
    case 'Monthly':
      return monthOf(day);
    case 'Quarterly':
      return quarterStart(monthOf(day));
    case 'Yearly':
      return yearOf(day);
  }
}

/** Every interval the days touch, in order. */
export function intervalsIn(
  { start, end }: Period,
  interval: ReportInterval,
  firstDayOfWeek: Weekday,
): string[] {
  if (interval === 'Daily') return daysFrom(start, end);
  const days =
    interval === 'Weekly'
      ? daysFrom(start, end)
      : monthsFrom(monthOf(start), monthOf(end)).map(monthStart);
  return [
    ...new Set(days.map(day => intervalOf(day, interval, firstDayOfWeek))),
  ];
}

/** The first and the last day of an interval. */
export function daysOfInterval(
  name: string,
  interval: ReportInterval,
  firstDayOfWeek: Weekday,
): Period {
  switch (interval) {
    case 'Daily':
      return { start: name, end: name };
    case 'Weekly':
      return { start: name, end: weekEnd(name, firstDayOfWeek) };
    case 'Monthly':
      return { start: monthStart(name), end: monthEnd(name) };
    case 'Quarterly':
      return { start: monthStart(name), end: monthEnd(addMonths(name, 2)) };
    case 'Yearly':
      return { start: `${name}-01-01`, end: `${name}-12-31` };
  }
}
