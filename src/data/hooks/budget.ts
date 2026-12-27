import type { BudgetSuggestions } from '../source/budget';
import type { ExpenseCategoryMonth } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import { budgetMonthRead, budgetMonthsRead, categoryGroupsRead } from './reads';

/** Every month that can be budgeted. */
export function useBudgetMonths() {
  return useSourceQuery(budgetMonthsRead);
}

/** A month like `2026-12` with its groups, categories and totals. */
export function useBudgetMonth(month: string) {
  return useSourceQuery(budgetMonthRead(month));
}

/** Overspent categories that take money from the next month. */
export function useOverspentCategories(month: string) {
  return useSourceQuery<ExpenseCategoryMonth[]>({
    key: ['overspent-categories', month],
    kinds: budgetMonthRead(month).kinds,
    read: async (_, reads) => {
      const { categoryGroups } = await reads.get(budgetMonthRead(month));
      return categoryGroups
        .flatMap(group => (group.is_income ? [] : group.categories))
        .filter(({ balance, carryover }) => balance < 0 && !carryover);
    },
  });
}

export function useCategoryGroups() {
  return useSourceQuery(categoryGroupsRead);
}

/** The amounts to offer beside each way to fill a category. */
export function useBudgetSuggestions(month: string, categoryId: string) {
  return useSourceQuery<BudgetSuggestions>({
    key: ['budget-suggestions', month, categoryId],
    kinds: budgetMonthRead(month).kinds,
    read: source => source.getBudgetSuggestions(month, categoryId),
  });
}
