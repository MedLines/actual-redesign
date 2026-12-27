import {
  addDays as addDaysToDate,
  addMonths as addMonthsToDate,
  differenceInCalendarDays,
  endOfWeek,
  format,
  isValid,
  parse,
  startOfWeek,
} from 'date-fns';

/** 0 is Sunday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const DAY = 'yyyy-MM-dd';

/** `2026-12-26` as a local date at noon, clear of any clock change. */
function toDate(day: string): Date {
  return new Date(
    Number(day.slice(0, 4)),
    Number(day.slice(5, 7)) - 1,
    Number(day.slice(8, 10)),
    12,
  );
}

export function fromDate(date: Date): string {
  return format(date, DAY);
}

/** Whether the text is a day that exists, such as `2026-12-26`. */
export function isDay(text: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(text) && isValid(parse(text, DAY, new Date(0)))
  );
}

export function addDays(day: string, count: number): string {
  return fromDate(addDaysToDate(toDate(day), count));
}

/** Keeps the day of the month, or takes the last one of a shorter month. */
export function addMonthsToDay(day: string, count: number): string {
  return fromDate(addMonthsToDate(toDate(day), count));
}

/** How many days `later` is after `earlier`, negative when it is before. */
export function daysBetween(earlier: string, later: string): number {
  return differenceInCalendarDays(toDate(later), toDate(earlier));
}

/** Every day from `start` to `end`, both included. */
export function daysFrom(start: string, end: string): string[] {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

export function weekdayOf(day: string): number {
  return toDate(day).getDay();
}

export function weekStart(day: string, firstDayOfWeek: Weekday = 0): string {
  return fromDate(startOfWeek(toDate(day), { weekStartsOn: firstDayOfWeek }));
}

export function weekEnd(day: string, firstDayOfWeek: Weekday = 0): string {
  return fromDate(endOfWeek(toDate(day), { weekStartsOn: firstDayOfWeek }));
}

/** Formats a day with a date-fns pattern. */
export function formatDay(day: string, pattern: string): string {
  return format(toDate(day), pattern);
}

/** Milliseconds since 1970, as text or number, as a local day. */
export function dayOfTimestamp(timestamp: string | number): string {
  return fromDate(new Date(Number(timestamp)));
}
