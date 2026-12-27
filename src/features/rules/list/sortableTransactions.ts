import type { Account, CategoryGroup, Payee, Transaction } from '@/data';

/** The transactions that have a category of their own: the parts of a split count, not the whole. */
function leavesOf(transactions: readonly Transaction[]): Transaction[] {
  return transactions.flatMap(transaction =>
    transaction.is_parent ? transaction.subtransactions : [transaction],
  );
}

type Budget = {
  payees: readonly Payee[];
  accounts: readonly Account[];
  categoryGroups: readonly CategoryGroup[];
};

/** The spending that needs a category. Transfers, income and accounts off the budget do not. */
export function sortableTransactions(
  transactions: readonly Transaction[],
  { payees, accounts, categoryGroups }: Budget,
): Transaction[] {
  const transferPayees = new Set(
    payees.flatMap(({ id, transfer_acct }) => (transfer_acct ? [id] : [])),
  );
  const offBudget = new Set(
    accounts.flatMap(({ id, offbudget }) => (offbudget ? [id] : [])),
  );
  const income = new Set(
    categoryGroups
      .filter(({ is_income }) => is_income)
      .flatMap(({ categories }) => categories.map(({ id }) => id)),
  );
  return leavesOf(transactions).filter(
    ({ payee, account, category }) =>
      !transferPayees.has(payee ?? '') &&
      !offBudget.has(account) &&
      !income.has(category ?? ''),
  );
}
