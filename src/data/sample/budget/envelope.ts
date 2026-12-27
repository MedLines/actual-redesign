import type { CategoryBudget, StoredCategory } from '../document';

type CategoryCells = Pick<StoredCategory, 'id' | 'is_income'>;

type ExpenseCells = {
  budgeted: number;
  spent: number;
  balance: number;
  carryover: boolean;
};

type IncomeCells = { received: number; carryover: boolean };

export type EnvelopeSheet = {
  expenses: ReadonlyMap<string, ExpenseCells>;
  income: ReadonlyMap<string, IncomeCells>;
  fromLastMonth: number;
  incomeAvailable: number;
  lastMonthOverspent: number;
  totalBudgeted: number;
  totalIncome: number;
  totalSpent: number;
  totalBalance: number;
  heldAutomatically: number;
  forNextMonth: number;
  toBudget: number;
};

type EnvelopeInput = {
  categories: readonly CategoryCells[];
  budgets: Readonly<Record<string, CategoryBudget>>;
  activity: ReadonlyMap<string, number>;
  /** Held for next month by hand. */
  held: number;
};

/**
 * One month of an envelope budget, worked out from the month before it. Follows
 * Actual's packages/loot-core/src/server/budget/envelope.ts.
 */
export function envelopeSheet(
  { categories, budgets, activity, held }: EnvelopeInput,
  previous: EnvelopeSheet | null,
): EnvelopeSheet {
  const expenses = new Map<string, ExpenseCells>();
  const income = new Map<string, IncomeCells>();
  let totalBudgeted = 0;
  let totalSpent = 0;
  let totalBalance = 0;
  let totalIncome = 0;
  let heldAutomatically = 0;
  let lastMonthOverspent = 0;

  for (const { id, is_income } of categories) {
    const { amount: budgeted = 0, carryover = false } = budgets[id] ?? {};
    const moved = activity.get(id) ?? 0;
    if (is_income) {
      income.set(id, { received: moved, carryover });
      totalIncome += moved;
      if (carryover) heldAutomatically += moved;
      continue;
    }
    const before = previous?.expenses.get(id);
    const left = before?.balance ?? 0;
    // Overspending comes off what there is to budget, unless it rolls over.
    const rollsOver = before?.carryover ?? false;
    if (!rollsOver) lastMonthOverspent += Math.min(0, left);
    const balance = budgeted + moved + (rollsOver ? left : Math.max(0, left));
    expenses.set(id, { budgeted, spent: moved, balance, carryover });
    totalBudgeted -= budgeted;
    totalSpent += moved;
    totalBalance += balance;
  }

  const fromLastMonth = previous
    ? previous.toBudget + previous.forNextMonth
    : 0;
  const incomeAvailable = totalIncome + fromLastMonth;
  const forNextMonth = held !== 0 ? held : heldAutomatically;
  return {
    expenses,
    income,
    fromLastMonth,
    incomeAvailable,
    lastMonthOverspent,
    totalBudgeted,
    totalIncome,
    totalSpent,
    totalBalance,
    heldAutomatically: held !== 0 ? 0 : heldAutomatically,
    forNextMonth,
    toBudget:
      incomeAvailable + lastMonthOverspent + totalBudgeted - forNextMonth,
  };
}
