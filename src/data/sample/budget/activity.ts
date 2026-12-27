import type { BudgetType } from '../../types';
import type { BudgetDocument, BudgetTable } from '../document';
import { offBudgetIds } from '../lookups';

import { addMonths, monthOf, monthsFrom } from '@/lib/months';

const MONTHS_BEFORE = 3;
const MONTHS_AHEAD = 12;
const MONTHS_PAST_LAST_BUDGET = 3;
const MOST_MONTHS_AHEAD = 60;

/** What went through each category, by month. Off budget accounts stay out. */
export type Activity = ReadonlyMap<string, ReadonlyMap<string, number>>;

export function activityByMonth(document: BudgetDocument): Activity {
  const offBudget = offBudgetIds(document.accounts);
  const activity = new Map<string, Map<string, number>>();
  for (const transaction of document.transactions) {
    const { category, account, date, amount } = transaction;
    if (!category || offBudget.has(account)) continue;
    const month = monthOf(date);
    const amounts = activity.get(month) ?? new Map<string, number>();
    amounts.set(category, (amounts.get(category) ?? 0) + amount);
    activity.set(month, amounts);
  }
  return activity;
}

export function budgetTypeOf({ preferences }: BudgetDocument): BudgetType {
  return preferences.budgetType ?? 'envelope';
}

export function budgetTableOf(document: BudgetDocument): BudgetTable {
  return budgetTypeOf(document) === 'tracking'
    ? document.trackingBudgets
    : document.envelopeBudgets;
}

/**
 * The months that can be budgeted: from a little before the first transaction to
 * a year past today, or past the last month that has a budget. Follows
 * getBudgetRange in Actual's packages/loot-core/src/server/budget/base.ts.
 */
export function budgetMonths(
  document: BudgetDocument,
  today: string,
): string[] {
  const current = monthOf(today);
  const first = document.transactions.reduce(
    (earliest, { date }) => (date < earliest ? date : earliest),
    today,
  );
  const lastBudgeted = Object.entries(budgetTableOf(document))
    .filter(([, row]) => Object.values(row).some(({ amount }) => amount !== 0))
    .reduce((latest, [month]) => (month > latest ? month : latest), current);
  const planned = addMonths(lastBudgeted, MONTHS_PAST_LAST_BUDGET);
  const usual = addMonths(current, MONTHS_AHEAD);
  const furthest = addMonths(current, MOST_MONTHS_AHEAD);
  const wanted = planned > usual ? planned : usual;
  return monthsFrom(
    addMonths(monthOf(first), -MONTHS_BEFORE),
    wanted < furthest ? wanted : furthest,
  );
}
