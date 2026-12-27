import { addDays, formatDay } from './dates';

/** The month of a day, `2026-12-26` as `2026-12`. */
export function monthOf(day: string): string {
  return day.slice(0, 7);
}

function indexOf(month: string): number {
  return Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;
}

function fromIndex(index: number): string {
  const year = String(Math.floor(index / 12)).padStart(4, '0');
  return `${year}-${String((index % 12) + 1).padStart(2, '0')}`;
}

export function isMonth(text: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(text);
}

export function addMonths(month: string, count: number): string {
  return fromIndex(indexOf(month) + count);
}

export function previousMonth(month: string): string {
  return addMonths(month, -1);
}

export function nextMonth(month: string): string {
  return addMonths(month, 1);
}

/** How many months `later` is after `earlier`, negative when it is before. */
export function monthsBetween(earlier: string, later: string): number {
  return indexOf(later) - indexOf(earlier);
}

/** Every month from `start` to `end`, both included. */
export function monthsFrom(start: string, end: string): string[] {
  const count = Math.max(0, monthsBetween(start, end) + 1);
  return Array.from({ length: count }, (_, offset) => addMonths(start, offset));
}

export function monthStart(month: string): string {
  return `${month}-01`;
}

export function monthEnd(month: string): string {
  return addDays(monthStart(nextMonth(month)), -1);
}

export function daysInMonth(month: string): number {
  return Number(monthEnd(month).slice(8, 10));
}

export function yearOf(monthOrDay: string): string {
  return monthOrDay.slice(0, 4);
}

/** The first month of the quarter the month is in. */
export function quarterStart(month: string): string {
  const index = indexOf(month);
  return fromIndex(index - (index % 3));
}

/** Formats a month with a date-fns pattern. */
export function formatMonth(month: string, pattern: string): string {
  return formatDay(monthStart(month), pattern);
}
