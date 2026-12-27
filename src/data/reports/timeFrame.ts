import type { TimeFrame } from '../types';

import { addDays, addMonthsToDay, daysBetween } from '@/lib/dates';
import {
  addMonths,
  isMonth,
  monthEnd,
  monthOf,
  monthsBetween,
  monthStart,
  quarterStart,
  yearOf,
} from '@/lib/months';

/** Two days or two months, both included. */
export type Period = { start: string; end: string };

type Known = { today: string; latestTransaction?: string | null };

function slideToToday({ start, end }: Period, today: string): Period {
  if (!isMonth(start) || !isMonth(end)) {
    return { start: addDays(today, -daysBetween(start, end)), end: today };
  }
  const month = monthOf(today);
  const width = monthsBetween(start, end);
  return width >= 0
    ? { start: addMonths(month, -width), end: month }
    : { start: month, end: month };
}

function lastMonthWithData({ today, latestTransaction }: Known): string {
  const month = monthOf(today);
  const latest = monthOf(latestTransaction ?? today);
  return latest > month ? latest : month;
}

/**
 * The months or days a report covers now, the last six months unless set. From
 * calculateTimeRange in Actual's reports/reportRanges.ts.
 */
export function resolveTimeFrame(
  timeFrame: TimeFrame | undefined,
  known: Known,
): Period {
  const { today } = known;
  const month = monthOf(today);
  if (!timeFrame) return { start: addMonths(month, -5), end: month };

  const { start, end } = timeFrame;
  const year = Number(yearOf(month));
  switch (timeFrame.mode) {
    case 'sliding-window':
      return slideToToday({ start, end }, today);
    case 'static':
      return { start, end };
    case 'full':
      return { start, end: lastMonthWithData(known) };
    case 'lastMonth':
      return { start: addMonths(month, -1), end: addMonths(month, -1) };
    case 'lastYear':
      return { start: `${year - 1}-01`, end: `${year - 1}-12` };
    case 'yearToDate':
      return { start: `${year}-01`, end: month };
    case 'priorYearToDate':
      return { start: `${year - 1}-01-01`, end: addMonthsToDay(today, -12) };
    case 'currentQuarter':
      return {
        start: quarterStart(month),
        end: addMonths(quarterStart(month), 2),
      };
    case 'previousQuarter':
      return {
        start: addMonths(quarterStart(month), -3),
        end: addMonths(quarterStart(month), -1),
      };
  }
}

/** From the first day to the last. */
export function toDays({ start, end }: Period): Period {
  return {
    start: isMonth(start) ? monthStart(start) : start,
    end: isMonth(end) ? monthEnd(end) : end,
  };
}

/** The months that the period touches. */
export function toMonths({ start, end }: Period): Period {
  return { start: monthOf(start), end: monthOf(end) };
}

export function isWithin(
  { date }: { date: string },
  { start, end }: Period,
): boolean {
  return date >= start && date <= end;
}
