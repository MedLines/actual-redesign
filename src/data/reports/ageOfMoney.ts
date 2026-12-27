import { matchesConditions } from '../conditions/matchesConditions';
import type { AgeOfMoneyMeta, ReportInterval, Transaction } from '../types';

import { intervalOf, intervalsIn } from './intervals';
import {
  filterTransactions,
  isOnBudget,
  type ReportData,
  transferAccountOf,
} from './reportData';
import { resolveTimeFrame, toDays } from './timeFrame';

import { groupBy } from '@/lib/collections';
import { daysBetween } from '@/lib/dates';
import { sum } from '@/lib/money';

export type AgeOfMoneyPoint = {
  /** A day, the Monday of a week or a month. */
  interval: string;
  /** In days. */
  age: number;
};

export type AgeOfMoneyReport = {
  /** In days. `null` before the first expense. */
  age: number | null;
  trend: 'up' | 'down' | 'stable';
  points: AgeOfMoneyPoint[];
  /** More was spent than came in, so the age is only part of the story. */
  hasTooLittleIncome: boolean;
};

type Payment = Pick<Transaction, 'date' | 'amount'>;
type Age = { date: string; days: number };

const PAYMENTS_IN_AVERAGE = 10;
const STABLE_WITHIN_DAYS = 2;
const MONDAY = 1;

const intervals: Record<
  NonNullable<AgeOfMoneyMeta['granularity']>,
  ReportInterval
> = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

/**
 * Pays each expense with the oldest money that is left, and says how many days
 * that money waited. Takes both lists oldest first. From calculateAgeOfMoney in
 * Actual's reports/spreadsheets/age-of-money-spreadsheet.ts.
 */
export function agesOfPayments(
  income: readonly Payment[],
  expenses: readonly Payment[],
): { ages: Age[]; hasTooLittleIncome: boolean } {
  const ages: Age[] = [];
  let hasTooLittleIncome = false;
  let next = 0;
  let left = income[0]?.amount ?? 0;
  for (const { date, amount } of expenses) {
    let toPay = Math.abs(amount);
    let paidWith: string | null = null;
    for (
      let source = income[next];
      toPay > 0 && source;
      source = income[next]
    ) {
      const paid = Math.min(left, toPay);
      if (paid > 0) paidWith = source.date;
      toPay -= paid;
      left -= paid;
      if (left > 0) break;
      next += 1;
      left = income[next]?.amount ?? 0;
    }
    if (toPay > 0) hasTooLittleIncome = true;
    if (paidWith !== null) {
      ages.push({ date, days: Math.max(0, daysBetween(paidWith, date)) });
    }
  }
  return { ages, hasTooLittleIncome };
}

function recentAverage(ages: readonly Age[]): number | null {
  const recent = ages.slice(-PAYMENTS_IN_AVERAGE);
  if (recent.length === 0) return null;
  return Math.round(sum(recent.map(({ days }) => days)) / recent.length);
}

function trendOf(
  points: readonly AgeOfMoneyPoint[],
): AgeOfMoneyReport['trend'] {
  const change = (points.at(-1)?.age ?? 0) - (points.at(-2)?.age ?? 0);
  if (points.length < 2 || Math.abs(change) <= STABLE_WITHIN_DAYS) {
    return 'stable';
  }
  return change > 0 ? 'up' : 'down';
}

/**
 * Whether the money really came in or went out. A transfer does only when the
 * other account is off the budget, or left out by the filter.
 */
function leavesTheAccounts(
  transaction: Transaction,
  data: ReportData,
  { conditions = [], conditionsOp = 'and' }: AgeOfMoneyMeta,
): boolean {
  const account = transferAccountOf(transaction, data);
  if (account === null || !isOnBudget({ account }, data)) return true;
  const onAccounts = conditions.filter(
    ({ field }) => field === 'account' || field === 'account_group',
  );
  return !matchesConditions(
    { ...transaction, account },
    { conditions: onAccounts, conditionsOp },
    data.context,
  );
}

export function ageOfMoneyReport(
  data: ReportData,
  meta: AgeOfMoneyMeta,
): AgeOfMoneyReport {
  const { today, transactions } = data;
  const { granularity = 'monthly' } = meta;
  const { start, end } = toDays(
    resolveTimeFrame(meta.timeFrame, {
      today,
      latestTransaction: transactions.at(-1)?.date,
    }),
  );
  const lastDay = end > today ? today : end;
  const rows = filterTransactions(data, meta).filter(
    row =>
      row.date <= lastDay &&
      isOnBudget(row, data) &&
      leavesTheAccounts(row, data, meta),
  );
  const { ages, hasTooLittleIncome } = agesOfPayments(
    rows.filter(({ amount }) => amount > 0),
    rows.filter(({ amount }) => amount < 0),
  );
  const shown = ages.filter(({ date }) => date >= start);

  const interval = intervals[granularity];
  const byInterval = groupBy(shown, ({ date }) =>
    intervalOf(date, interval, MONDAY),
  );
  const known: Age[] = [];
  const points: AgeOfMoneyPoint[] = [];
  const period = { start, end: interval === 'Monthly' ? end : lastDay };
  for (const name of intervalsIn(period, interval, MONDAY)) {
    known.push(...(byInterval.get(name) ?? []));
    const age = recentAverage(known);
    if (age !== null) points.push({ interval: name, age });
  }
  return {
    age: recentAverage(shown),
    trend: trendOf(points),
    points,
    hasTooLittleIncome,
  };
}
