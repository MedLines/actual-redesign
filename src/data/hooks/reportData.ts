import { type ReportData, transactionsForReports } from '../reports/reportData';
import type { Period } from '../reports/timeFrame';
import type { BudgetMonth } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import { firstDayOfWeekOf } from './preferences';
import type { ReadCache, SourceQuery } from './ReadCache';
import {
  accountsRead,
  budgetMonthRead,
  budgetMonthsRead,
  categoryGroupsRead,
  filterContextRead,
  payeesRead,
  preferencesRead,
  transactionsRead,
} from './reads';

const reportDataRead: SourceQuery<ReportData> = {
  key: ['report-data'],
  kinds: [
    'transactions',
    'accounts',
    'payees',
    'categories',
    'filters',
    'tags',
    'preferences',
  ],
  async read(source, reads) {
    const [transactions, accounts, categoryGroups, payees, tags, context] =
      await Promise.all([
        reads.get(transactionsRead),
        reads.get(accountsRead),
        reads.get(categoryGroupsRead),
        reads.get(payeesRead),
        source.getTags(),
        reads.get(filterContextRead),
      ]);
    return {
      today: source.today(),
      firstDayOfWeek: firstDayOfWeekOf(await reads.get(preferencesRead)),
      transactions: transactionsForReports(transactions),
      accounts,
      categoryGroups,
      payees,
      tags,
      context,
    };
  },
};

/** Leaves out the months that cannot be budgeted. */
export async function readBudgets(
  { start, end }: Period,
  reads: ReadCache,
): Promise<BudgetMonth[]> {
  const months = await reads.get(budgetMonthsRead);
  return Promise.all(
    months
      .filter(month => month >= start && month <= end)
      .map(month => reads.get(budgetMonthRead(month))),
  );
}

type ReportKind = 'transactions' | 'budgets' | 'schedules-and-budgets';

const kindsOfReport: Record<ReportKind, SourceQuery<unknown>['kinds']> = {
  transactions: reportDataRead.kinds,
  budgets: [...reportDataRead.kinds, 'budgets'],
  'schedules-and-budgets': [
    ...reportDataRead.kinds,
    'schedules',
    'rules',
    'budgets',
  ],
};

export function useReport<Report>(
  name: string,
  /** What the report needs beside the transactions. */
  needs: ReportKind,
  options: unknown,
  read: (data: ReportData, reads: ReadCache) => Report | Promise<Report>,
) {
  return useSourceQuery<Report>({
    key: ['report', name, options],
    kinds: kindsOfReport[needs],
    read: async (_, reads) => read(await reads.get(reportDataRead), reads),
  });
}
