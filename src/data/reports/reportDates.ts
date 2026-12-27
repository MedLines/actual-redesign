import type { CustomReport } from '../types';

import type { Period } from './timeFrame';

import {
  addDays,
  addMonthsToDay,
  weekEnd,
  type Weekday,
  weekStart,
} from '@/lib/dates';
import {
  addMonths,
  monthEnd,
  monthOf,
  monthStart,
  quarterStart,
  yearOf,
} from '@/lib/months';

type ReportDatesContext = {
  today: string;
  firstDayOfWeek: Weekday;
  /** `null` in a budget without transactions. */
  earliestTransaction: string | null;
  latestTransaction: string | null;
};

type DateChoice = Pick<
  CustomReport,
  | 'dateRange'
  | 'isDateStatic'
  | 'startDate'
  | 'endDate'
  | 'includeCurrentInterval'
  | 'interval'
>;

function months(start: string, end: string): Period {
  return { start: monthStart(start), end: monthEnd(end) };
}

function resolveDateRange(
  { dateRange, includeCurrentInterval }: DateChoice,
  { today, firstDayOfWeek, ...known }: ReportDatesContext,
): Period {
  const month = monthOf(today);
  const quarter = quarterStart(month);
  const lastYear = Number(yearOf(today)) - 1;
  const lastMonths = (count: number) =>
    months(
      addMonths(month, -count),
      includeCurrentInterval ? month : addMonths(month, -1),
    );
  switch (dateRange) {
    case 'This week':
      return {
        start: weekStart(today, firstDayOfWeek),
        end: weekEnd(today, firstDayOfWeek),
      };
    case 'Last week': {
      const dayInLastWeek = addDays(today, -7);
      return {
        start: weekStart(dayInLastWeek, firstDayOfWeek),
        end: weekEnd(
          includeCurrentInterval ? today : dayInLastWeek,
          firstDayOfWeek,
        ),
      };
    }
    case 'This month':
      return months(month, month);
    case 'Last month':
      return months(addMonths(month, -1), addMonths(month, -1));
    case 'Current quarter':
      return months(quarter, addMonths(quarter, 2));
    case 'Previous quarter':
      return months(addMonths(quarter, -3), addMonths(quarter, -1));
    case 'Last 30 days':
      return { start: addDays(today, -29), end: today };
    case 'Last 3 months':
      return lastMonths(3);
    case 'Last 6 months':
      return lastMonths(6);
    case '6 months':
      return months(addMonths(month, -5), month);
    case 'Last 12 months':
      return lastMonths(12);
    case 'Year to date':
      return { start: `${yearOf(today)}-01-01`, end: today };
    case 'Last year':
      return { start: `${lastYear}-01-01`, end: `${lastYear}-12-31` };
    case 'Prior year to date':
      return {
        start: `${lastYear}-01-01`,
        end: addMonthsToDay(today, -12),
      };
    case 'All time':
      return {
        start: known.earliestTransaction ?? today,
        end: known.latestTransaction ?? today,
      };
  }
}

/** The ranges that start no earlier than the budget does. */
const clippedRanges = new Set<CustomReport['dateRange']>([
  'Last month',
  'Current quarter',
  'Previous quarter',
  'Last 30 days',
  'Year to date',
  'Last year',
  'Prior year to date',
]);

/** Months, quarters and years are always counted whole. */
function wholeIntervals(
  { start, end }: Period,
  interval: CustomReport['interval'],
): Period {
  if (interval === 'Daily' || interval === 'Weekly') return { start, end };
  if (interval === 'Yearly') {
    return { start: `${yearOf(start)}-01-01`, end: `${yearOf(end)}-12-31` };
  }
  return months(monthOf(start), monthOf(end));
}

/**
 * The first and the last day a custom report counts. "Last 6 months" is the six
 * months before this one, and this one too when it is included. From
 * getLiveRange in Actual's reports/getLiveRange.ts.
 */
export function resolveReportDates(
  report: DateChoice,
  context: ReportDatesContext,
): Period {
  if (report.isDateStatic) {
    const { startDate: start, endDate: end } = report;
    return wholeIntervals({ start, end }, report.interval);
  }
  const period = resolveDateRange(report, context);
  const earliest = context.earliestTransaction;
  const isClipped =
    clippedRanges.has(report.dateRange) &&
    earliest !== null &&
    period.start < earliest &&
    earliest <= period.end;
  return wholeIntervals(
    isClipped ? { ...period, start: earliest } : period,
    report.interval,
  );
}
