import type { SummaryContent, SummaryMeta, Transaction } from '../types';

import {
  filterTransactions,
  type ReportData,
  type ReportFilter,
} from './reportData';
import {
  isWithin,
  type Period,
  resolveTimeFrame,
  toDays,
  toMonths,
} from './timeFrame';

import { daysBetween } from '@/lib/dates';
import { sum } from '@/lib/money';
import { daysInMonth, monthOf, monthsBetween } from '@/lib/months';

const DAYS_IN_YEAR = 365.25;

export type SummaryReport = Period & {
  type: SummaryContent['type'];
  /** Whole cents, or a percentage with two decimals. `null` without a divisor. */
  value: number | null;
  /** What was divided, and by what. */
  dividend: number;
  divisor: number;
};

/** The last month counts for the part of it that has passed. */
function countMonths({ start, end }: Period): number {
  const lastDay = Number(end.slice(8, 10));
  return (
    monthsBetween(monthOf(start), monthOf(end)) +
    lastDay / daysInMonth(monthOf(end))
  );
}

function divide(dividend: number, divisor: number): number | null {
  return divisor === 0 ? null : Math.round(dividend / divisor);
}

export function summaryReport(
  data: ReportData,
  meta: SummaryMeta,
): SummaryReport {
  const { today, transactions } = data;
  const { content = { type: 'sum' } } = meta;
  const months = toMonths(
    resolveTimeFrame(meta.timeFrame, {
      today,
      latestTransaction: transactions.at(-1)?.date,
    }),
  );
  const wholeMonths = toDays(months);
  const period = {
    start: wholeMonths.start,
    end: months.end === monthOf(today) ? today : wholeMonths.end,
  };

  const rowsOf = (filter: ReportFilter, isAllTime = false) =>
    filterTransactions(data, filter).filter(
      row => isAllTime || isWithin(row, period),
    );
  const totalOf = (rows: readonly Transaction[]) =>
    sum(rows.map(({ amount }) => amount));
  const rows = rowsOf(meta);
  const dividend = totalOf(rows);
  const { type } = content;
  switch (type) {
    case 'sum':
      return { ...period, type, value: dividend, dividend, divisor: 1 };
    case 'avgPerTransact': {
      const divisor = rows.length;
      const value = divide(dividend, divisor);
      return { ...period, type, value, dividend, divisor };
    }
    case 'avgPerDay': {
      const first = transactions.find(row => isWithin(row, period));
      const divisor = first ? daysBetween(first.date, period.end) + 1 : 0;
      const value = divide(dividend, divisor);
      return { ...period, type, value, dividend, divisor };
    }
    case 'avgPerMonth': {
      const divisor = countMonths(period);
      const value = divide(dividend, divisor);
      return { ...period, type, value, dividend, divisor };
    }
    case 'avgPerYear': {
      const divisor =
        (daysBetween(period.start, period.end) + 1) / DAYS_IN_YEAR;
      const value = divide(dividend, divisor);
      return { ...period, type, value, dividend, divisor };
    }
    case 'percentage': {
      const { divisorConditions, divisorConditionsOp } = content;
      const divisor = totalOf(
        rowsOf(
          { conditions: divisorConditions, conditionsOp: divisorConditionsOp },
          content.divisorAllTimeDateRange,
        ),
      );
      const share = divide(dividend * 10_000, divisor);
      const value = share === null ? null : share / 100;
      return { ...period, type, value, dividend, divisor };
    }
  }
}
