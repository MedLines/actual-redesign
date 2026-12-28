import type { RecurConfig, RecurPattern } from '../types';

import { addDays, addMonthsToDay, daysBetween, weekdayOf } from '@/lib/dates';
import {
  addMonths,
  daysInMonth,
  monthOf,
  monthsBetween,
  monthStart,
} from '@/lib/months';

const weekdays = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

/** Far enough for any schedule, near enough to stop one that never ends. */
const HORIZON_YEARS = 60;

type Occurrence = {
  /** The day the pattern gives. */
  planned: string;
  /** The same day, or the working day beside it when weekends are skipped. */
  date: string;
};

export function isRecurring(date: string | RecurConfig): date is RecurConfig {
  return typeof date === 'object';
}

/** `null` in a month that is too short, which Actual leaves out. */
function dayInMonth(month: string, day: number): string | null {
  return day > daysInMonth(month)
    ? null
    : `${month}-${String(day).padStart(2, '0')}`;
}

function lastDay(month: string): string {
  return `${month}-${daysInMonth(month)}`;
}

function patternInMonth(month: string, pattern: RecurPattern): string | null {
  if (pattern.type === 'day') {
    return pattern.value === -1
      ? lastDay(month)
      : dayInMonth(month, pattern.value);
  }

  const weekday = weekdays.indexOf(pattern.type);
  if (pattern.value < 0) {
    const last = lastDay(month);
    const back = (weekdayOf(last) - weekday + 7) % 7;
    const day = addDays(last, -back + (pattern.value + 1) * 7);
    return monthOf(day) === month ? day : null;
  }
  const first = monthStart(month);
  const ahead = (weekday - weekdayOf(first) + 7) % 7;
  const day = addDays(first, ahead + (pattern.value - 1) * 7);
  return monthOf(day) === month ? day : null;
}

/** The days of one step of the recurrence, `step` counted from its start. */
function daysInStep(config: RecurConfig, step: number): string[] {
  const { frequency, interval = 1, patterns = [], start } = config;
  const count = step * Math.max(1, interval);
  const sameDayIn = (month: string) => {
    const day = dayInMonth(month, Number(start.slice(8, 10)));
    return day ? [day] : [];
  };
  switch (frequency) {
    case 'daily':
      return [addDays(start, count)];
    case 'weekly':
      return [addDays(start, count * 7)];
    case 'yearly':
      return sameDayIn(addMonths(monthOf(start), count * 12));
    case 'monthly': {
      const month = addMonths(monthOf(start), count);
      if (patterns.length === 0) {
        return sameDayIn(month);
      }
      const days = patterns
        .map(pattern => patternInMonth(month, pattern))
        .filter(day => day !== null);
      return [...new Set(days)].sort();
    }
  }
}

function skipWeekend(day: string, config: RecurConfig): string {
  const weekday = weekdayOf(day);
  if (!config.skipWeekend || (weekday !== 0 && weekday !== 6)) return day;
  return config.weekendSolveMode === 'before'
    ? addDays(day, weekday === 0 ? -2 : -1)
    : addDays(day, weekday === 0 ? 1 : 2);
}

/** The first step that can hold a day on or after `from`. */
function firstStep(config: RecurConfig, from: string): number {
  if (from <= config.start || config.endMode === 'after_n_occurrences') {
    return 0;
  }
  const interval = Math.max(1, config.interval ?? 1);
  const length = {
    daily: daysBetween(config.start, from),
    weekly: daysBetween(config.start, from) / 7,
    monthly: monthsBetween(monthOf(config.start), monthOf(from)),
    yearly: monthsBetween(monthOf(config.start), monthOf(from)) / 12,
  }[config.frequency];
  return Math.max(0, Math.floor(length / interval) - 1);
}

function* occurrences(
  config: RecurConfig,
  from: string = config.start,
): Generator<Occurrence> {
  const horizon = addMonthsToDay(
    from > config.start ? from : config.start,
    HORIZON_YEARS * 12,
  );
  const last =
    config.endMode === 'on_date' && config.endDate ? config.endDate : horizon;
  const limit =
    config.endMode === 'after_n_occurrences'
      ? (config.endOccurrences ?? 1)
      : Infinity;

  let count = 0;
  for (let step = firstStep(config, from); ; step += 1) {
    const days = daysInStep(config, step);
    for (const planned of days) {
      if (planned < config.start) continue;
      if (planned > last || count >= limit) return;
      count += 1;
      yield { planned, date: skipWeekend(planned, config) };
    }
    if (monthOfStep(config, step) > monthOf(horizon)) return;
  }
}

/** Guards patterns that never give a day, such as a sixth Monday. */
function monthOfStep(config: RecurConfig, step: number): string {
  return config.frequency === 'monthly'
    ? addMonths(monthOf(config.start), step * Math.max(1, config.interval ?? 1))
    : '';
}

function lastOccurrence(config: RecurConfig): string | null {
  if (!config.endMode || config.endMode === 'never') return null;
  let last: string | null = null;
  for (const { date } of occurrences(config)) last = date;
  return last;
}

/**
 * The date a schedule is due on, seen from the day `from`. A recurrence that
 * has ended gives its last date.
 */
export function nextDateFrom(
  date: string | RecurConfig,
  from: string,
): string | null {
  if (!isRecurring(date)) return date;
  for (const occurrence of occurrences(date, from)) {
    if (occurrence.planned >= from || occurrence.date >= from) {
      return occurrence.date;
    }
  }
  return lastOccurrence(date);
}

/** The first date after `after`, or `null` when there is none. */
export function nextDateAfter(
  date: string | RecurConfig,
  after: string,
): string | null {
  if (!isRecurring(date)) return null;
  for (const occurrence of occurrences(date, after)) {
    if (occurrence.date > after) return occurrence.date;
  }
  return null;
}

/** Every date from `start` to `end`, both included. */
export function datesBetween(
  date: string | RecurConfig,
  start: string,
  end: string,
): string[] {
  if (!isRecurring(date)) return date >= start && date <= end ? [date] : [];
  const dates: string[] = [];
  for (const occurrence of occurrences(date, start)) {
    if (occurrence.planned > addDays(end, 2)) break;
    if (occurrence.date >= start && occurrence.date <= end) {
      dates.push(occurrence.date);
    }
  }
  return dates;
}

/** The first `count` dates on or after `start`. */
export function firstDates(
  date: string | RecurConfig,
  start: string,
  count: number,
): string[] {
  if (!isRecurring(date)) return date >= start ? [date] : [];
  const dates: string[] = [];
  for (const occurrence of occurrences(date, start)) {
    if (dates.length >= count) break;
    if (occurrence.date >= start) dates.push(occurrence.date);
  }
  return dates;
}
