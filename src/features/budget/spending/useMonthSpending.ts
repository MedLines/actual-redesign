import { useMemo } from 'react';

import {
  expenseCategories,
  visibleExpenseCategories,
} from '../shared/budgetMonth';

import { type Purchase, purchasesOf } from './purchases';

import {
  type BudgetMonth,
  type ExpenseCategoryMonth,
  useAccounts,
  useDates,
  useTransactions,
} from '@/data';
import {
  addMonths,
  daysInMonth,
  monthEnd,
  monthOf,
  monthStart,
} from '@/lib/months';

const MONTHS_SHOWN = 12;

export type MonthSpending = {
  month: string;
  isCurrentMonth: boolean;
  dayCount: number;
  /** How many days of the month are over, today included. */
  daysPassed: number;
  /** Without savings nobody took from: money put aside is not spending. */
  categories: ExpenseCategoryMonth[];
  spent: number;
  budgeted: number;
  /** Of these categories, in this month and the eleven before it. */
  purchases: Purchase[];
};

function isSpending({ goal, spent }: ExpenseCategoryMonth): boolean {
  return goal === null || spent !== 0;
}

function daysPassedOf(month: string, today: string): number {
  const current = monthOf(today);
  if (month > current) return 0;
  return month < current ? daysInMonth(month) : Number(today.slice(8, 10));
}

/** What the spending card counts. `null` while it is being read. */
export function useMonthSpending(budget: BudgetMonth): MonthSpending | null {
  const { month } = budget;
  const { today } = useDates();
  const { data: accounts } = useAccounts();
  const { data: list } = useTransactions({
    start: monthStart(addMonths(month, 1 - MONTHS_SHOWN)),
    end: monthEnd(month),
  });

  return useMemo(() => {
    if (!accounts || !list) return null;
    // Actual leaves hidden categories out of the totals of a tracking budget.
    const counted =
      budget.type === 'tracking'
        ? visibleExpenseCategories(budget)
        : expenseCategories(budget);
    const categories = counted.filter(isSpending);
    const total = (field: 'spent' | 'budgeted') =>
      categories.reduce((sum, category) => sum + category[field], 0);
    return {
      month,
      isCurrentMonth: month === monthOf(today),
      dayCount: daysInMonth(month),
      daysPassed: daysPassedOf(month, today),
      categories,
      spent: 0 - total('spent'),
      budgeted: total('budgeted'),
      purchases: purchasesOf(list.transactions, {
        accountIds: new Set(
          accounts.filter(({ offbudget }) => !offbudget).map(({ id }) => id),
        ),
        categoryIds: new Set(counted.map(category => category.id)),
      }),
    };
  }, [accounts, budget, list, month, today]);
}
