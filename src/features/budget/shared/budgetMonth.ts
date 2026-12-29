import type {
  BudgetMonth,
  Category,
  CategoryGroupMonth,
  ExpenseCategoryMonth,
  ExpenseGroupMonth,
  IncomeCategoryMonth,
  IncomeGroupMonth,
} from '@/data';

export type CategoryMonth = ExpenseCategoryMonth | IncomeCategoryMonth;

export function expenseGroups(budget: BudgetMonth): ExpenseGroupMonth[] {
  return budget.categoryGroups.filter(group => !group.is_income);
}

export function incomeGroups(budget: BudgetMonth): IncomeGroupMonth[] {
  return budget.categoryGroups.filter(group => group.is_income);
}

export function expenseCategories(budget: BudgetMonth): ExpenseCategoryMonth[] {
  return expenseGroups(budget).flatMap(({ categories }) => categories);
}

/** The categories money can be moved to and from. */
export function visibleExpenseCategories(
  budget: BudgetMonth,
): ExpenseCategoryMonth[] {
  return expenseGroups(budget)
    .filter(({ hidden }) => !hidden)
    .flatMap(({ categories }) => categories)
    .filter(({ hidden }) => !hidden);
}

export function findGroup(
  budget: BudgetMonth,
  groupId: string,
): CategoryGroupMonth | undefined {
  return budget.categoryGroups.find(({ id }) => id === groupId);
}

export function findCategory(
  budget: BudgetMonth,
  categoryId: string,
): CategoryMonth | undefined {
  return budget.categoryGroups
    .flatMap((group): CategoryMonth[] => group.categories)
    .find(({ id }) => id === categoryId);
}

/** Leaves out what is hidden, unless hidden categories are shown. */
export function shown<Item extends Pick<Category, 'hidden'>>(
  items: readonly Item[],
  showsHidden: boolean,
): Item[] {
  return items.filter(({ hidden }) => showsHidden || !hidden);
}

/** What every category together was given, as a positive amount. */
export function plannedExpenses(budget: BudgetMonth): number {
  // `-0` would be written with a minus.
  return budget.type === 'envelope'
    ? 0 - budget.totalBudgeted
    : budget.totalBudgeted;
}

/** Tracking compares with a plan, so before anything is budgeted nothing can be over it. */
export function hasPlan(budget: BudgetMonth): boolean {
  return budget.type === 'envelope' || plannedExpenses(budget) !== 0;
}

export function isOverspent(
  { balance }: Pick<ExpenseCategoryMonth, 'balance'>,
  isPlanned: boolean,
): boolean {
  return isPlanned && balance < 0;
}

export type Funds = Pick<ExpenseCategoryMonth, 'spent' | 'balance'> &
  Partial<Pick<ExpenseCategoryMonth, 'goal'>>;

/** What there was to spend this month, or the goal of a savings category. */
export function fundsOf({ spent, balance, goal }: Funds): number {
  return goal?.amount ?? Math.max(balance - spent, 0 - spent);
}

/** How much of the money is still there, from 0 to 1. Below 0 when overspent. */
export function shareLeft(category: Funds, isPlanned: boolean): number {
  if (category.balance < 0) return isPlanned ? -1 : 0;
  const funds = fundsOf(category);
  return funds > 0 ? Math.min(1, category.balance / funds) : 0;
}
