import {
  needsCategory,
  queryTransactions,
  type TransactionList,
  type TransactionQuery,
} from '../transactions/queryTransactions';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';
import { filterContextRead, readAccountsById, transactionsRead } from './reads';

export function transactionListRead(
  query: TransactionQuery,
): SourceQuery<TransactionList> {
  return {
    key: ['transaction-list', query],
    kinds: ['transactions', ...filterContextRead.kinds],
    read: async (_, reads) =>
      queryTransactions(
        await reads.get(transactionsRead),
        query,
        await reads.get(filterContextRead),
        await readAccountsById(reads),
      ),
  };
}

/** The transactions that fit the query, and what they add up to. */
export function useTransactions(query: TransactionQuery = {}) {
  return useSourceQuery(transactionListRead(query));
}

export const uncategorizedCountRead: SourceQuery<number> = {
  key: ['uncategorized-count'],
  kinds: ['transactions', ...filterContextRead.kinds],
  read: async (_, reads) => {
    const context = await reads.get(filterContextRead);
    const transactions = await reads.get(transactionsRead);
    return transactions
      .flatMap(transaction => [transaction, ...transaction.subtransactions])
      .filter(transaction => needsCategory(transaction, context)).length;
  },
};

/** How many transactions still need a category. */
export function useUncategorizedCount() {
  return useSourceQuery(uncategorizedCountRead);
}
