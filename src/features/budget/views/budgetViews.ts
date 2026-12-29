import {
  hasPlan,
  isOverspent,
  shareLeft,
  visibleExpenseCategories,
} from '../shared/budgetMonth';

import type {
  BudgetMonth,
  ExpenseCategoryMonth,
  ExpenseGroupMonth,
} from '@/data';
import { sum } from '@/lib/money';

/** The ways to see a part of the budget. Without one, every category shows. */
export const budgetViews = ['overspent', 'low', 'left', 'unbudgeted'] as const;
export type BudgetView = (typeof budgetViews)[number];

/** Less than this share of the money is still there. */
const LOW = 1 / 3;

const belongsTo: Record<
  BudgetView,
  (category: ExpenseCategoryMonth, isPlanned: boolean) => boolean
> = {
  overspent: isOverspent,
  // What is spent to the last cent, such as the rent, asks for nothing. What is saved up for a goal is still to grow.
  low: (category, isPlanned) => {
    if (category.goal) return false;
    const share = shareLeft(category, isPlanned);
    return share > 0 && share < LOW;
  },
  left: ({ balance }) => balance > 0,
  unbudgeted: ({ budgeted }) => budgeted === 0,
};

export function idsInView(budget: BudgetMonth, view: BudgetView): string[] {
  const isPlanned = hasPlan(budget);
  return visibleExpenseCategories(budget)
    .filter(category => belongsTo[view](category, isPlanned))
    .map(({ id }) => id);
}

const total = (
  items: readonly Pick<ExpenseGroupMonth, 'budgeted' | 'spent' | 'balance'>[],
) => ({
  budgeted: sum(items.map(({ budgeted }) => budgeted)),
  spent: sum(items.map(({ spent }) => spent)),
  balance: sum(items.map(({ balance }) => balance)),
});

/** The same month with only these categories, and the totals of those. */
export function onlyCategories(
  budget: BudgetMonth,
  ids: ReadonlySet<string>,
): BudgetMonth {
  const groups = budget.categoryGroups.flatMap(group => {
    if (group.is_income) return [];
    const categories = group.categories.filter(({ id }) => ids.has(id));
    return categories.length > 0
      ? [{ ...group, categories, ...total(categories) }]
      : [];
  });
  const { budgeted, spent, balance } = total(groups);
  return {
    ...budget,
    categoryGroups: groups,
    totalBudgeted: budget.type === 'envelope' ? 0 - budgeted : budgeted,
    totalSpent: spent,
    totalBalance: balance,
  };
}
