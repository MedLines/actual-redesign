import type { BudgetAction, BudgetSuggestions } from '../../source/budget';
import { findById } from '../collections';
import type {
  BudgetDocument,
  BudgetTable,
  CategoryBudget,
  StoredCategory,
} from '../document';

import {
  type Activity,
  activityByMonth,
  budgetTableOf,
  budgetTypeOf,
} from './activity';

import {
  addMonths,
  monthOf,
  monthsFrom,
  previousMonth,
  yearOf,
} from '@/lib/months';

function withBudgetTable(
  document: BudgetDocument,
  table: BudgetTable,
): BudgetDocument {
  return budgetTypeOf(document) === 'tracking'
    ? { ...document, trackingBudgets: table }
    : { ...document, envelopeBudgets: table };
}

export function budgetedAmount(
  document: BudgetDocument,
  month: string,
  categoryId: string,
): number {
  return budgetTableOf(document)[month]?.[categoryId]?.amount ?? 0;
}

export function setCategoryBudget(
  document: BudgetDocument,
  month: string,
  categoryId: string,
  fields: Partial<CategoryBudget>,
): BudgetDocument {
  findById(document.categories, categoryId);
  const table = budgetTableOf(document);
  const row = table[month] ?? {};
  const cell = { amount: 0, carryover: false, ...row[categoryId], ...fields };
  return withBudgetTable(document, {
    ...table,
    [month]: { ...row, [categoryId]: cell },
  });
}

export function setCarryover(
  document: BudgetDocument,
  months: readonly string[],
  categoryId: string,
  carryover: boolean,
): BudgetDocument {
  return months.reduce(
    (next, month) => setCategoryBudget(next, month, categoryId, { carryover }),
    document,
  );
}

/** The first month the category was budgeted or used, up to `lastMonth`. */
function firstActivityMonth(
  document: BudgetDocument,
  activity: Activity,
  categoryId: string,
  lastMonth: string,
): string | null {
  const budgeted = Object.entries(budgetTableOf(document))
    .filter(([, row]) => row[categoryId] !== undefined)
    .map(([month]) => month);
  const used = [...activity]
    .filter(([, amounts]) => amounts.has(categoryId))
    .map(([month]) => month);
  const [first] = [...budgeted, ...used]
    .filter(month => month <= lastMonth)
    .sort();
  return first ?? null;
}

/**
 * The average of what went through a category in the full months before `month`,
 * without the months before it was first used. Follows getCategoryAverage in
 * Actual's packages/loot-core/src/server/budget/actions.ts.
 */
function categoryAverage(
  document: BudgetDocument,
  activity: Activity,
  categoryId: string,
  month: string,
  monthCount: number,
  today: string,
): number {
  const before = previousMonth(month);
  const lastFull = previousMonth(monthOf(today));
  const last = before > lastFull ? lastFull : before;
  const first = firstActivityMonth(document, activity, categoryId, last);
  const months = monthsFrom(addMonths(last, 1 - monthCount), last).filter(
    candidate => first === null || candidate >= first,
  );
  const total = months.reduce(
    (sum, candidate) => sum + (activity.get(candidate)?.get(categoryId) ?? 0),
    0,
  );
  return months.length === 0 ? 0 : Math.round(total / months.length);
}

/** Leaves out hidden categories, and income where it is not planned. */
function categoriesFor(
  document: BudgetDocument,
  action: BudgetAction,
  ids?: readonly string[],
): StoredCategory[] {
  const hiddenGroups = new Set(
    document.categoryGroups.filter(({ hidden }) => hidden).map(({ id }) => id),
  );
  const isTracking = budgetTypeOf(document) === 'tracking';
  return document.categories.filter(category => {
    if (category.is_income && !isTracking) return false;
    if (ids) return ids.includes(category.id);
    if (action === 'set-zero') return true;
    return !category.hidden && !hiddenGroups.has(category.group_id);
  });
}

const averageMonths = {
  'set-3-month-average': 3,
  'set-6-month-average': 6,
  'set-12-month-average': 12,
} as const;

/** The average as it is budgeted: positive for what usually goes out. */
function averageToBudget(
  document: BudgetDocument,
  activity: Activity,
  { id, is_income }: StoredCategory,
  month: string,
  monthCount: number,
  today: string,
): number {
  const average = categoryAverage(
    document,
    activity,
    id,
    month,
    monthCount,
    today,
  );
  return is_income || average === 0 ? average : -average;
}

function lastMonthBudget(
  document: BudgetDocument,
  month: string,
  categoryId: string,
): number | undefined {
  return budgetTableOf(document)[previousMonth(month)]?.[categoryId]?.amount;
}

export function budgetSuggestions(
  document: BudgetDocument,
  month: string,
  categoryId: string,
  today: string,
): BudgetSuggestions {
  const category = findById(document.categories, categoryId);
  const activity = activityByMonth(document);
  const average = (monthCount: number) =>
    averageToBudget(document, activity, category, month, monthCount, today);
  return {
    lastMonth: lastMonthBudget(document, month, categoryId) ?? null,
    average3: average(3),
    average6: average(6),
    average12: average(12),
  };
}

export function applyBudgetAction(
  document: BudgetDocument,
  month: string,
  action: BudgetAction,
  today: string,
  categoryIds?: readonly string[],
): BudgetDocument {
  const categories = categoriesFor(document, action, categoryIds);
  const setAmounts = (
    amountOf: (category: StoredCategory) => number | undefined,
    months: readonly string[] = [month],
  ) =>
    categories.reduce((next, category) => {
      const amount = amountOf(category);
      if (amount === undefined) return next;
      return months.reduce(
        (changed, target) =>
          setCategoryBudget(changed, target, category.id, { amount }),
        next,
      );
    }, document);

  switch (action) {
    case 'set-zero':
      return setAmounts(() => 0);
    case 'copy-last-month':
      return setAmounts(({ id }) => lastMonthBudget(document, month, id));
    case 'copy-until-year-end':
      return setAmounts(
        ({ id }) => budgetedAmount(document, month, id),
        monthsFrom(addMonths(month, 1), `${yearOf(month)}-12`),
      );
    default: {
      const activity = activityByMonth(document);
      return setAmounts(category =>
        averageToBudget(
          document,
          activity,
          category,
          month,
          averageMonths[action],
          today,
        ),
      );
    }
  }
}
