import type { BudgetMonth, NewCustomReport } from '../types';

import { allowsCategory } from './categoryFilter';
import { filterTransactions, isOnBudget, type ReportData } from './reportData';
import type { ReportGrouping, ReportRowHead } from './reportRows';

import { monthStart } from '@/lib/months';

/** Some money, and the rows it counts for. */
export type ReportEntry = {
  date: string;
  amount: number;
  row: ReportRowHead;
  category: ReportRowHead | null;
};

export type ReportGroupings = {
  rows: ReportGrouping;
  categories: ReportGrouping;
};

export function transactionEntries(
  data: ReportData,
  report: NewCustomReport,
  { rows, categories }: ReportGroupings,
): ReportEntry[] {
  const hidden = new Set(
    data.categoryGroups.flatMap(group =>
      group.categories
        .filter(category => group.hidden || category.hidden)
        .map(({ id }) => id),
    ),
  );
  return filterTransactions(data, report)
    .filter(row => report.showOffBudget || isOnBudget(row, data))
    .filter(
      row =>
        report.showUncategorized ||
        row.category !== null ||
        !isOnBudget(row, data),
    )
    .filter(
      ({ category }) =>
        report.showHiddenCategories || !hidden.has(category ?? ''),
    )
    .flatMap(transaction => {
      const { date, amount } = transaction;
      const row = rows.rowOf(transaction);
      const category = categories.rowOf(transaction);
      return row ? [{ date, amount, row, category }] : [];
    });
}

export function budgetEntries(
  data: ReportData,
  report: NewCustomReport,
  { rows, categories }: ReportGroupings,
  months: readonly BudgetMonth[],
): ReportEntry[] {
  return months.flatMap(({ month, categoryGroups }) =>
    categoryGroups
      .flatMap((group): { id: string; budgeted: number }[] => group.categories)
      .filter(({ id }) => allowsCategory(id, report, data))
      .flatMap(({ id, budgeted }) => {
        const row = rows.rowOfCategory?.(id);
        const category = categories.rowOfCategory?.(id) ?? null;
        const date = monthStart(month);
        return row ? [{ date, amount: budgeted, row, category }] : [];
      }),
  );
}
