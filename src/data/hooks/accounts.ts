import {
  runningBalances,
  totalsByAccount,
} from '../transactions/queryTransactions';
import type { AccountTotals } from '../transactions/queryTransactions';
import type { AccountGroup } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';
import { accountsRead, transactionsRead } from './reads';

export const accountGroupsRead: SourceQuery<AccountGroup[]> = {
  key: ['account-groups'],
  kinds: ['accounts'],
  read: source => source.getAccountGroups(),
};

export const accountBalancesRead: SourceQuery<Map<string, AccountTotals>> = {
  key: ['account-balances'],
  kinds: ['transactions'],
  read: async (_, reads) => totalsByAccount(await reads.get(transactionsRead)),
};

/** Every account, closed ones too, in the order they are shown. */
export function useAccounts() {
  return useSourceQuery(accountsRead);
}

export function useAccountGroups() {
  return useSourceQuery(accountGroupsRead);
}

/** Balances by account id. An account without transactions is not in it. */
export function useAccountBalances() {
  return useSourceQuery(accountBalancesRead);
}

/** The balance of the account after each of its transactions, by id. */
export function useRunningBalances(accountId: string) {
  return useSourceQuery<Map<string, number>>({
    key: ['running-balances', accountId],
    kinds: ['transactions'],
    read: async (_, reads) => {
      const transactions = await reads.get(transactionsRead);
      return runningBalances(
        transactions.filter(({ account }) => account === accountId),
      );
    },
  });
}
