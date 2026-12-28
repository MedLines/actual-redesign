import type { CategoryBudget } from '../../sample/document';
import type { BudgetMonth, CategoryGroupMonth, SavingsGoal } from '../../types';
import type { EngineBudgetMonth } from '../engineTypes';

type CategoryExtras = {
  type: BudgetMonth['type'];
  /** What the engine leaves out for income, by category. */
  budgets: Readonly<Record<string, CategoryBudget>>;
  goals: ReadonlyMap<string, SavingsGoal>;
};

function readGroup(
  group: EngineBudgetMonth['categoryGroups'][number],
  { budgets, goals }: CategoryExtras,
): CategoryGroupMonth {
  const { budgeted = 0, balance = 0, spent = 0, received = 0 } = group;
  const { id, name, hidden } = group;
  const shared = { id, name, hidden, budgeted, balance };
  if (group.is_income) {
    return {
      ...shared,
      is_income: true,
      received,
      categories: group.categories.map(category => ({
        ...pickCategory(category),
        is_income: true,
        received: category.received ?? 0,
        carryover:
          category.carryover ?? budgets[category.id]?.carryover ?? false,
      })),
    };
  }
  return {
    ...shared,
    is_income: false,
    spent,
    categories: group.categories.map(category => ({
      ...pickCategory(category),
      is_income: false,
      spent: category.spent ?? 0,
      carryover: category.carryover ?? false,
      goal: goals.get(category.id) ?? null,
    })),
  };
}

function pickCategory({
  id,
  name,
  hidden,
  group_id,
  budgeted = 0,
  balance = 0,
}: EngineBudgetMonth['categoryGroups'][number]['categories'][number]) {
  return { id, name, hidden, group_id, budgeted, balance };
}

/** The numbers are the ones Actual worked out. Nothing is counted again here. */
export function readBudgetMonth(
  sheet: EngineBudgetMonth,
  extras: CategoryExtras,
): BudgetMonth {
  const categoryGroups = sheet.categoryGroups.map(group =>
    readGroup(group, extras),
  );
  const { month, totalIncome, totalSpent, totalBalance } = sheet;
  // Actual has a zero with a minus sign when nothing is budgeted.
  const totalBudgeted = sheet.totalBudgeted + 0;
  const totals = {
    ...{ month, totalBudgeted, totalIncome, totalSpent, totalBalance },
    categoryGroups,
  };
  const income = categoryGroups.filter(group => group.is_income);
  if (extras.type === 'tracking') {
    const budgetedIncome = income.reduce(
      (total, { budgeted }) => total + budgeted,
      0,
    );
    return {
      ...totals,
      type: 'tracking',
      budgetedIncome,
      projectedSavings: budgetedIncome - totalBudgeted,
      savings: totalIncome + totalSpent,
    };
  }
  const { incomeAvailable, fromLastMonth, lastMonthOverspent } = sheet;
  const { forNextMonth, toBudget } = sheet;
  const heldByIncome = income
    .flatMap(({ categories }) => categories)
    .filter(({ carryover }) => carryover)
    .reduce((total, { received }) => total + received, 0);
  return {
    ...totals,
    ...{ incomeAvailable, fromLastMonth, lastMonthOverspent },
    ...{ forNextMonth, toBudget },
    type: 'envelope',
    // An amount held by hand takes the place of what income holds by itself.
    heldAutomatically: forNextMonth === heldByIncome ? heldByIncome : 0,
  };
}
