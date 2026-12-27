import type {
  BudgetMonth,
  SpendingAverageRange,
  SpendingMeta,
  Transaction,
} from '../types';

import { allowsCategory } from './categoryFilter';
import { filterTransactions, isOnBudget, type ReportData } from './reportData';

import { sumBy } from '@/lib/collections';
import { sum } from '@/lib/money';
import {
  addMonths,
  daysInMonth,
  monthOf,
  monthsFrom,
  previousMonth,
} from '@/lib/months';

/** What was spent from the first of the month up to a day. Negative. */
export type SpendingDay = {
  /** 1 to 28. The last one takes in the rest of the month. */
  day: number;
  /** `null` for days that are still to come. */
  spent: number | null;
  /** The other month, the budget or the average, as the report asks. */
  comparedWith: number;
};

export type SpendingReport = {
  month: string;
  mode: NonNullable<SpendingMeta['mode']>;
  /** The months behind `comparedWith`. Empty when that is the budget. */
  comparedMonths: string[];
  days: SpendingDay[];
  /** Today in the current month, the whole month in any other. */
  upToNow: { day: number; spent: number; comparedWith: number };
  /** Positive when less was spent than in the comparison. */
  difference: number;
};

const LAST_DAY = 28;

/** The month to show, which follows the calendar in a live report. */
export function spendingMonth(meta: SpendingMeta, today: string): string {
  const follows =
    meta.isLive || (meta.mode ?? 'single-month') !== 'single-month';
  return follows ? monthOf(today) : (meta.compare ?? monthOf(today));
}

function averageMonths(
  range: SpendingAverageRange,
  month: string,
  { transactions }: ReportData,
): string[] {
  const last = previousMonth(month);
  switch (range.mode) {
    case 'last-n-months':
      return monthsFrom(addMonths(month, -range.months), last);
    case 'year-to-date':
      return monthsFrom(`${month.slice(0, 4)}-01`, last);
    case 'all-time':
      return monthsFrom(monthOf(transactions[0]?.date ?? month), last);
  }
}

function dayOf(date: string): number {
  return Math.min(LAST_DAY, Number(date.slice(8, 10)));
}

/** The running total for each of the 28 days. */
function runningTotals(
  transactions: readonly Transaction[],
  month: string,
): number[] {
  const byDay = sumBy(
    transactions.filter(({ date }) => monthOf(date) === month),
    ({ date }) => dayOf(date),
    ({ amount }) => amount,
  );
  let total = 0;
  return Array.from(
    { length: LAST_DAY },
    (_, index) => (total += byDay.get(index + 1) ?? 0),
  );
}

function runningBudget(
  month: string,
  budgets: readonly BudgetMonth[],
  meta: SpendingMeta,
  data: ReportData,
): number[] {
  const budgeted = sum(
    budgets
      .flatMap(({ categoryGroups }) => categoryGroups)
      .flatMap(group => (group.is_income ? [] : group.categories))
      .filter(({ id }) => allowsCategory(id, meta, data))
      .map(category => category.budgeted),
  );
  const days = daysInMonth(month);
  return Array.from({ length: LAST_DAY }, (_, index) => {
    const passed = index + 1 === LAST_DAY ? days : index + 1;
    return 0 - Math.round((budgeted * passed) / days);
  });
}

function average(totals: readonly number[][]): number[] {
  return Array.from({ length: LAST_DAY }, (_, index) =>
    totals.length === 0
      ? 0
      : Math.round(sum(totals.map(days => days[index] ?? 0)) / totals.length),
  );
}

/** `budgets` holds the budget of the month from `spendingMonth`, if it has one. */
export function spendingReport(
  data: ReportData,
  meta: SpendingMeta,
  budgets: readonly BudgetMonth[],
): SpendingReport {
  const { today, categoryGroups } = data;
  const { mode = 'single-month' } = meta;
  const month = spendingMonth(meta, today);
  const incomeCategories = new Set(
    categoryGroups
      .filter(group => group.is_income)
      .flatMap(group => group.categories.map(({ id }) => id)),
  );
  const rows = filterTransactions(data, meta).filter(
    row => isOnBudget(row, data) && !incomeCategories.has(row.category ?? ''),
  );

  const monthsToCompare = (): string[] => {
    if (mode === 'budget') return [];
    if (mode === 'single-month') {
      const chosen = meta.isLive ? undefined : meta.compareTo;
      return [chosen ?? previousMonth(month)];
    }
    const range = meta.averageRange ?? { mode: 'last-n-months', months: 3 };
    return averageMonths(range, month, data);
  };
  const comparedMonths = monthsToCompare();
  const comparison =
    mode === 'budget'
      ? runningBudget(month, budgets, meta, data)
      : average(comparedMonths.map(other => runningTotals(rows, other)));

  const lastDay = month === monthOf(today) ? dayOf(today) : LAST_DAY;
  const daysPassed = month > monthOf(today) ? 0 : lastDay;
  const totals = runningTotals(
    rows.filter(({ date }) => date <= today),
    month,
  );
  const days = totals.map((total, index): SpendingDay => ({
    day: index + 1,
    spent: index < daysPassed ? total : null,
    comparedWith: comparison[index] ?? 0,
  }));
  const upToNow = {
    day: lastDay,
    spent: totals[lastDay - 1] ?? 0,
    comparedWith: comparison[lastDay - 1] ?? 0,
  };
  return {
    month,
    mode,
    comparedMonths,
    days,
    upToNow,
    difference: upToNow.spent - upToNow.comparedWith,
  };
}
