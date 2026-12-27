import { matchesConditions } from '../conditions/matchesConditions';
import { scheduledAmount } from '../schedules/status';
import { type ScheduleWithStatus, unpaidDates } from '../schedules/upcoming';
import type { BalanceForecastMeta } from '../types';

import {
  filterTransactions,
  type ReportData,
  transferAccountOf,
} from './reportData';

import { groupBy, sumBy } from '@/lib/collections';
import { addDays, addMonthsToDay, daysFrom } from '@/lib/dates';
import { sum } from '@/lib/money';
import { monthOf } from '@/lib/months';

/** A payment that a schedule will make. */
export type ForecastPayment = {
  schedule: string;
  date: string;
  account: string;
  payee: string | null;
  amount: number;
};

export type BalanceForecastPoint = {
  /** A day, or the last day of each month. */
  date: string;
  balance: number;
  /** What the schedules paid since the point before. */
  payments: ForecastPayment[];
};

export type BalanceForecastReport = {
  points: BalanceForecastPoint[];
  /** The day with the least money, whatever the points show. */
  lowest: { date: string; balance: number };
  /** At the end. */
  balance: number;
  /** Zero or negative. What usually goes out in a day beside the schedules. */
  usualSpendingPerDay: number;
};

export const DEFAULT_FORECAST_MONTHS = 12;
const DAYS_OF_USUAL_SPENDING = 90;

/** Both sides of a transfer are payments, each for its own account. */
function paymentsOf(
  schedule: ScheduleWithStatus,
  last: string,
  data: ReportData,
): ForecastPayment[] {
  const { today } = data;
  const { id, account, payee } = schedule;
  if (account === null) return [];
  const amount = scheduledAmount(schedule.amount);
  const target = transferAccountOf({ payee }, data);
  const ownPayee =
    data.payees.find(({ transfer_acct }) => transfer_acct === account)?.id ??
    null;
  return unpaidDates(schedule, last).flatMap(dueDate => {
    // A missed payment still has to be paid, so it counts today. Actual leaves it out.
    const date = dueDate < today ? today : dueDate;
    const payment = { schedule: id, date, account, payee, amount };
    return target === null
      ? [payment]
      : [
          payment,
          { ...payment, account: target, payee: ownPayee, amount: -amount },
        ];
  });
}

function matchesPayment(
  payment: ForecastPayment,
  { conditions = [], conditionsOp = 'and' }: BalanceForecastMeta,
  data: ReportData,
): boolean {
  const isTransfer = transferAccountOf(payment, data) !== null;
  return matchesConditions(
    {
      ...payment,
      category: null,
      notes: null,
      cleared: false,
      reconciled: false,
      imported_payee: null,
      transfer_id: isTransfer ? payment.schedule : null,
      is_parent: false,
    },
    { conditions, conditionsOp },
    data.context,
  );
}

/** The first of the lowest, when there are more. */
export function lowestPoint(
  points: readonly BalanceForecastPoint[],
  today: string,
): BalanceForecastReport['lowest'] {
  return points.reduce(
    (lowest, { date, balance }) =>
      balance < lowest.balance ? { date, balance } : lowest,
    { date: today, balance: Infinity },
  );
}

/**
 * Carries the balance of the accounts forward with what is planned. Follows
 * Actual's packages/loot-core/src/server/forecast.
 */
export function balanceForecastReport(
  data: ReportData,
  meta: BalanceForecastMeta,
  schedules: readonly ScheduleWithStatus[],
): BalanceForecastReport {
  const { today } = data;
  const {
    accounts = data.accounts.map(({ id }) => id),
    monthsFromToday = DEFAULT_FORECAST_MONTHS,
    granularity = 'Daily',
    includeUsualSpending = false,
  } = meta;
  const end = addMonthsToDay(today, monthsFromToday);
  const rows = filterTransactions(data, meta).filter(({ account }) =>
    accounts.includes(account),
  );

  const windowStart = addDays(today, -DAYS_OF_USUAL_SPENDING);
  const usualSpending = rows.filter(
    row =>
      row.amount < 0 &&
      row.schedule === null &&
      row.date > windowStart &&
      row.date <= today &&
      transferAccountOf(row, data) === null,
  );
  const usualSpendingPerDay = includeUsualSpending
    ? sum(usualSpending.map(({ amount }) => amount)) / DAYS_OF_USUAL_SPENDING
    : 0;

  const payments = groupBy(
    schedules
      .flatMap(schedule => paymentsOf(schedule, end, data))
      .filter(({ account }) => accounts.includes(account))
      .filter(payment => matchesPayment(payment, meta, data)),
    ({ date }) => date,
  );
  const known = sumBy(
    rows,
    ({ date }) => date,
    ({ amount }) => amount,
  );

  let settled = sum(
    [...known].filter(([date]) => date < today).map(([, amount]) => amount),
  );
  const daily = daysFrom(today, end).map(
    (date, index): BalanceForecastPoint => {
      const planned = payments.get(date) ?? [];
      settled += (known.get(date) ?? 0) + sum(planned.map(row => row.amount));
      const balance = settled + Math.round(usualSpendingPerDay * index);
      return { date, balance, payments: planned };
    },
  );

  return {
    points: granularity === 'Daily' ? daily : lastPointOfMonths(daily),
    lowest: lowestPoint(daily, today),
    balance: daily.at(-1)?.balance ?? settled,
    usualSpendingPerDay: Math.round(usualSpendingPerDay),
  };
}

function lastPointOfMonths(
  daily: readonly BalanceForecastPoint[],
): BalanceForecastPoint[] {
  return [...groupBy(daily, ({ date }) => monthOf(date)).values()].flatMap(
    days => {
      const last = days.at(-1);
      if (!last) return [];
      return [{ ...last, payments: days.flatMap(({ payments }) => payments) }];
    },
  );
}
