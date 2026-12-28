import { BudgetSourceError } from '../BudgetSourceError';
import {
  readBudgetMonth as readOwnMonth,
  readBudgetMonths,
} from '../sample/budget/readMonth';
import type { BudgetMonth } from '../types';

import type { Engine } from './engine';
import { readBudgetMonth } from './reading/budgetMonth';
import type { ActualBudget, GoalTable } from './reading/document';

function withGoals(month: BudgetMonth, goals: GoalTable): BudgetMonth {
  const row = goals.get(month.month);
  if (!row) return month;
  return {
    ...month,
    categoryGroups: month.categoryGroups.map(group =>
      group.is_income
        ? group
        : {
            ...group,
            categories: group.categories.map(category => ({
              ...category,
              goal: row.get(category.id) ?? null,
            })),
          },
    ),
  } as BudgetMonth;
}

/**
 * A month as our own copy has it, for as long as the engine is behind. `null`
 * for one that only Actual still has, as it keeps every month it once made.
 */
export function readOpenMonth(
  { document, goals }: ActualBudget,
  month: string,
  today: string,
): BudgetMonth | null {
  if (!readBudgetMonths(document, today).includes(month)) return null;
  return withGoals(readOwnMonth(document, month, today), goals);
}

/** A month with the numbers that Actual itself works out. */
export async function readEngineMonth(
  engine: Engine,
  { document, goals, months }: ActualBudget,
  month: string,
): Promise<BudgetMonth> {
  if (!months.includes(month)) {
    throw new BudgetSourceError('not-found', `${month} has no budget`);
  }
  const { budgetType: type = 'envelope' } = document.preferences;
  const budgets =
    type === 'tracking' ? document.trackingBudgets : document.envelopeBudgets;
  return readBudgetMonth(await engine.getBudgetMonth(month), {
    type,
    budgets: budgets[month] ?? {},
    goals: goals.get(month) ?? new Map(),
  });
}
