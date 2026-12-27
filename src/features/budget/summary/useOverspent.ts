import { hasPlan } from '../shared/budgetMonth';

import {
  type BudgetMonth,
  type ExpenseCategoryMonth,
  useOverspentCategories,
} from '@/data';

const NONE: ExpenseCategoryMonth[] = [];

/** The categories that ask for attention. Without a plan there is nothing to overspend. */
export function useOverspent(budget: BudgetMonth): ExpenseCategoryMonth[] {
  const { data = NONE } = useOverspentCategories(budget.month);
  return hasPlan(budget) ? data : NONE;
}
