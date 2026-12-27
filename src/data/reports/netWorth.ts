import type { NetWorthMeta, Transaction } from '../types';

import { intervalOf, intervalsIn } from './intervals';
import { filterTransactions, type ReportData } from './reportData';
import { type Period, resolveTimeFrame, toDays } from './timeFrame';

import { groupBy, sumBy } from '@/lib/collections';
import { addDays, addMonthsToDay } from '@/lib/dates';
import { sum } from '@/lib/money';

export type NetWorthPoint = {
  /** A day, the first day of a week, a month or a year. */
  interval: string;
  netWorth: number;
  assets: number;
  /** Zero or negative. */
  debts: number;
  change: number;
  /** By account id. */
  balances: Record<string, number>;
};

export type NetWorthReport = {
  points: NetWorthPoint[];
  /** At the end of the period. */
  netWorth: number;
  /** From the first point to the last. */
  totalChange: number;
  lowest: number;
  highest: number;
  /** The accounts that had money or debt in this period. */
  accounts: { id: string; name: string }[];
};

type NetWorthInterval = NonNullable<NetWorthMeta['interval']>;

/** Money on its way between two accounts counts from the day it arrived. */
function alignTransfers(transactions: readonly Transaction[]): Transaction[] {
  const byId = new Map(transactions.map(row => [row.id, row]));
  return transactions.map(transaction => {
    const other = byId.get(transaction.transfer_id ?? '');
    const isPair =
      other !== undefined && other.amount + transaction.amount === 0;
    return isPair && other.date > transaction.date
      ? { ...transaction, date: other.date }
      : transaction;
  });
}

/**
 * Starts one interval early, to show what the first one changed, unless the
 * budget is younger than that.
 */
function periodWithStart(
  { start, end }: Period,
  interval: NetWorthInterval,
  { transactions, today }: ReportData,
): Period {
  const byDay = interval === 'Daily' || interval === 'Weekly';
  const lastDay = byDay && end > today ? today : end;
  const earliest = transactions[0]?.date;
  if (earliest === undefined || earliest >= start) {
    return { start, end: lastDay };
  }
  return {
    start: byDay ? addDays(start, -1) : addMonthsToDay(start, -1),
    end: lastDay,
  };
}

export function netWorthReport(
  data: ReportData,
  meta: NetWorthMeta,
): NetWorthReport {
  const { interval = 'Monthly' } = meta;
  const { accounts, transactions, firstDayOfWeek, today } = data;
  const period = periodWithStart(
    toDays(
      resolveTimeFrame(meta.timeFrame, {
        today,
        latestTransaction: transactions.at(-1)?.date,
      }),
    ),
    interval,
    data,
  );
  const nameOf = (day: string) => intervalOf(day, interval, firstDayOfWeek);
  const intervals = intervalsIn(period, interval, firstDayOfWeek);
  const first = intervals[0] ?? '';

  const rows = alignTransfers(filterTransactions(data, meta));
  const amountOf = ({ amount }: Transaction) => amount;
  const accountOf = ({ account }: Transaction) => account;
  const balances = sumBy(
    rows.filter(({ date }) => nameOf(date) < first),
    accountOf,
    amountOf,
  );
  const changes = groupBy(rows, ({ date }) => nameOf(date));

  let before = sum(balances.values());
  const points = intervals.map((name): NetWorthPoint => {
    const inInterval = sumBy(changes.get(name) ?? [], accountOf, amountOf);
    for (const [account, amount] of inInterval) {
      balances.set(account, (balances.get(account) ?? 0) + amount);
    }
    const all = [...balances.values()];
    const netWorth = sum(all);
    const change = netWorth - before;
    before = netWorth;
    return {
      interval: name,
      netWorth,
      assets: sum(all.filter(balance => balance > 0)),
      debts: sum(all.filter(balance => balance < 0)),
      change,
      balances: Object.fromEntries(balances),
    };
  });

  const totals = points.map(({ netWorth }) => netWorth);
  const last = totals.at(-1) ?? 0;
  return {
    points,
    netWorth: last,
    totalChange: last - (totals[0] ?? 0),
    lowest: totals.length > 0 ? Math.min(...totals) : 0,
    highest: totals.length > 0 ? Math.max(...totals) : 0,
    accounts: accounts
      .filter(({ id }) => points.some(point => point.balances[id]))
      .map(({ id, name }) => ({ id, name })),
  };
}
