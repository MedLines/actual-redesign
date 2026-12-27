import type { Category, CategoryGroup } from './category';

/** `envelope` gives every dollar a job. `tracking` compares plans with results. */
export type BudgetType = 'envelope' | 'tracking';

/** What a savings category is working towards. Read only. */
export type SavingsGoal = {
  amount: number;
};

export type ExpenseCategoryMonth = Category & {
  is_income: false;
  budgeted: number;
  /** Negative when money went out. */
  spent: number;
  balance: number;
  /** Whether an overspent balance rolls over instead of coming off next month. */
  carryover: boolean;
  goal: SavingsGoal | null;
};

export type IncomeCategoryMonth = Category & {
  is_income: true;
  received: number;
  /** Always 0 in an envelope budget, where income is not planned. */
  budgeted: number;
  balance: number;
  /** Envelope: hold what arrives here for next month. Tracking: roll over. */
  carryover: boolean;
};

export type ExpenseGroupMonth = Omit<CategoryGroup, 'categories'> & {
  is_income: false;
  budgeted: number;
  spent: number;
  balance: number;
  categories: ExpenseCategoryMonth[];
};

export type IncomeGroupMonth = Omit<CategoryGroup, 'categories'> & {
  is_income: true;
  received: number;
  budgeted: number;
  balance: number;
  categories: IncomeCategoryMonth[];
};

export type CategoryGroupMonth = ExpenseGroupMonth | IncomeGroupMonth;

type BudgetMonthTotals = {
  /** `2026-12` */
  month: string;
  /** As in `@actual-app/api`: negative in an envelope budget, where it is taken. */
  totalBudgeted: number;
  totalIncome: number;
  /** Negative when money went out. */
  totalSpent: number;
  /** The sum of every category balance. */
  totalBalance: number;
  categoryGroups: CategoryGroupMonth[];
};

export type EnvelopeBudgetMonth = BudgetMonthTotals & {
  type: 'envelope';
  /** This month's income plus what came over from last month. */
  incomeAvailable: number;
  /** What last month left to budget, with the money it held for this month. */
  fromLastMonth: number;
  /** Zero or negative: overspending that did not roll over. */
  lastMonthOverspent: number;
  /** Money held for next month, by hand or by an income category. */
  forNextMonth: number;
  /** The part of `forNextMonth` that income categories hold by themselves. */
  heldAutomatically: number;
  toBudget: number;
};

export type TrackingBudgetMonth = BudgetMonthTotals & {
  type: 'tracking';
  budgetedIncome: number;
  /** Planned income minus planned expenses. */
  projectedSavings: number;
  /** Income received minus what was spent. */
  savings: number;
};

export type BudgetMonth = EnvelopeBudgetMonth | TrackingBudgetMonth;
