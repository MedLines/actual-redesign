import {
  type ConditionContext,
  createConditionContext,
} from '../conditions/context';
import type {
  Account,
  BudgetMonth,
  CategoryGroup,
  Payee,
  Schedule,
  SyncedPreferences,
  Transaction,
} from '../types';

import type { ReadCache, SourceQuery } from './ReadCache';

/** The questions that others are built on. */
export const accountsRead: SourceQuery<Account[]> = {
  key: ['accounts'],
  kinds: ['accounts'],
  read: source => source.getAccounts(),
};

export const categoryGroupsRead: SourceQuery<CategoryGroup[]> = {
  key: ['category-groups'],
  kinds: ['categories'],
  read: source => source.getCategoryGroups(),
};

export const payeesRead: SourceQuery<Payee[]> = {
  key: ['payees'],
  kinds: ['payees', 'accounts'],
  read: source => source.getPayees(),
};

export const transactionsRead: SourceQuery<Transaction[]> = {
  key: ['transactions'],
  kinds: ['transactions'],
  read: source => source.getTransactions(),
};

export const schedulesRead: SourceQuery<Schedule[]> = {
  key: ['schedules'],
  kinds: ['schedules', 'rules'],
  read: source => source.getSchedules(),
};

export const preferencesRead: SourceQuery<SyncedPreferences> = {
  key: ['preferences'],
  kinds: ['preferences'],
  read: source => source.getPreferences(),
};

export const budgetMonthsRead: SourceQuery<string[]> = {
  key: ['budget-months'],
  kinds: ['budgets', 'transactions', 'preferences'],
  read: source => source.getBudgetMonths(),
};

export function budgetMonthRead(month: string): SourceQuery<BudgetMonth> {
  return {
    key: ['budget-month', month],
    kinds: ['budgets', 'categories', 'transactions', 'accounts', 'preferences'],
    read: source => source.getBudgetMonth(month),
  };
}

/** What a filter needs to know to compare names and groups. */
export const filterContextRead: SourceQuery<ConditionContext> = {
  key: ['filter-context'],
  kinds: ['accounts', 'payees', 'categories', 'filters'],
  async read(source, reads) {
    const [accounts, accountGroups, payees, categoryGroups, savedFilters] =
      await Promise.all([
        reads.get(accountsRead),
        source.getAccountGroups(),
        reads.get(payeesRead),
        reads.get(categoryGroupsRead),
        source.getFilters(),
      ]);
    return createConditionContext('filter', {
      accounts,
      accountGroups,
      payees,
      categoryGroups,
      savedFilters,
    });
  },
};

export async function readAccountsById(
  reads: ReadCache,
): Promise<Map<string, Account>> {
  const accounts = await reads.get(accountsRead);
  return new Map(accounts.map(account => [account.id, account]));
}
