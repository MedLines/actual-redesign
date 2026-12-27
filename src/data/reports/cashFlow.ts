import type { CashFlowMeta, Transaction } from '../types';

import { intervalOf, intervalsIn } from './intervals';
import {
  filterTransactions,
  isOnBudget,
  type ReportData,
  transferAccountOf,
} from './reportData';
import { type Period, resolveTimeFrame, toDays } from './timeFrame';

import { groupBy } from '@/lib/collections';
import { daysBetween } from '@/lib/dates';
import { sum } from '@/lib/money';

export type CashFlowInterval = 'Daily' | 'Monthly';

export type CashFlowPoint = {
  /** A day or a month. */
  interval: string;
  income: number;
  /** Zero or negative. */
  expenses: number;
  /** Transfers with other accounts, in and out. */
  transfers: number;
  /** What is in the accounts on the budget at the end. */
  balance: number;
};

export type CashFlowReport = {
  interval: CashFlowInterval;
  points: CashFlowPoint[];
  income: number;
  /** Zero or negative. */
  expenses: number;
  transfers: number;
  /** Income minus expenses, without transfers. */
  net: number;
  balance: number;
  /** From the first point to the last. */
  balanceChange: number;
};

type Flow = Pick<CashFlowPoint, 'income' | 'expenses' | 'transfers'>;

const MOST_DAYS_BY_DAY = 93;

function flowOf(transactions: readonly Transaction[], data: ReportData): Flow {
  const flow: Flow = { income: 0, expenses: 0, transfers: 0 };
  for (const transaction of transactions) {
    const { amount } = transaction;
    if (transferAccountOf(transaction, data)) flow.transfers += amount;
    else if (amount > 0) flow.income += amount;
    else flow.expenses += amount;
  }
  return flow;
}

function untilToday({ start, end }: Period, today: string): Period {
  return { start, end: end > today ? today : end };
}

/** By day for up to three months and by month from there, unless set. */
export function cashFlowReport(
  data: ReportData,
  meta: CashFlowMeta,
  chosenInterval?: CashFlowInterval,
): CashFlowReport {
  const { today, transactions, firstDayOfWeek } = data;
  const period = untilToday(
    toDays(
      resolveTimeFrame(meta.timeFrame, {
        today,
        latestTransaction: transactions.at(-1)?.date,
      }),
    ),
    today,
  );
  const interval =
    chosenInterval ??
    (daysBetween(period.start, period.end) > MOST_DAYS_BY_DAY
      ? 'Monthly'
      : 'Daily');
  const nameOf = (day: string) => intervalOf(day, interval, firstDayOfWeek);
  const intervals = intervalsIn(period, interval, firstDayOfWeek);
  const first = intervals[0] ?? '';

  const rows = filterTransactions(data, meta).filter(row =>
    isOnBudget(row, data),
  );
  const byInterval = groupBy(rows, ({ date }) => nameOf(date));
  let balance = sum(
    rows.filter(({ date }) => nameOf(date) < first).map(row => row.amount),
  );
  const points = intervals.map((name): CashFlowPoint => {
    const flow = flowOf(byInterval.get(name) ?? [], data);
    balance += flow.income + flow.expenses + flow.transfers;
    return { interval: name, ...flow, balance };
  });

  const income = sum(points.map(point => point.income));
  const expenses = sum(points.map(point => point.expenses));
  return {
    interval,
    points,
    income,
    expenses,
    transfers: sum(points.map(point => point.transfers)),
    net: income + expenses,
    balance,
    balanceChange: balance - (points[0]?.balance ?? balance),
  };
}
