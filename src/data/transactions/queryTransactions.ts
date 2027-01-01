import type { ConditionContext, ConditionSubject } from '../conditions/context';
import { matchesConditions } from '../conditions/matchesConditions';
import type { Account, FilterConditions, Transaction } from '../types';

import { sumBy } from '@/lib/collections';
import { sum, toUnits } from '@/lib/money';

export type TransactionScope =
  | 'all'
  | 'on-budget'
  | 'off-budget'
  | 'closed'
  /** What still needs a category. */
  | 'uncategorized';

export type TransactionSort = {
  field:
    | 'date'
    | 'payee'
    | 'account'
    | 'category'
    | 'amount'
    | 'notes'
    | 'cleared';
  direction: 'ascending' | 'descending';
};

export type TransactionQuery = Partial<FilterConditions> & {
  /** One account. Leaves `scope` out. */
  accountId?: string;
  scope?: TransactionScope;
  /** Looks in payees, notes, categories, accounts, amounts and dates. */
  search?: string;
  start?: string;
  end?: string;
  /** Newest first unless set. */
  sort?: TransactionSort;
};

export type TransactionList = {
  /** A split is here when it or one of its parts matches. */
  transactions: Transaction[];
  /** What the matching transactions add up to. */
  total: number;
};

export type AccountTotals = {
  balance: number;
  /** Reconciled transactions included. */
  cleared: number;
  uncleared: number;
};

/** Whether the budget is still waiting to hear where the money went. */
export function needsCategory(
  transaction: Transaction,
  { accounts, payees }: ConditionContext,
): boolean {
  if (transaction.category || transaction.is_parent) return false;
  if (accounts.get(transaction.account)?.offbudget) return false;
  if (!transaction.transfer_id) return true;
  const target = payees.get(transaction.payee ?? '')?.transfer_acct ?? '';
  return accounts.get(target)?.offbudget ?? false;
}

function inScope(
  { account: accountId }: Transaction,
  { accountId: wanted, scope = 'all' }: TransactionQuery,
  accounts: ReadonlyMap<string, Account>,
): boolean {
  if (wanted) return accountId === wanted;
  const account = accounts.get(accountId);
  if (!account) return false;
  switch (scope) {
    case 'on-budget':
    case 'uncategorized':
      return !account.offbudget && (scope !== 'on-budget' || !account.closed);
    case 'off-budget':
      return account.offbudget && !account.closed;
    case 'closed':
      return account.closed;
    default:
      return true;
  }
}

function searchText(
  transaction: Transaction,
  { accounts, payees, categories }: ConditionContext,
): string {
  const { account, payee, category, notes, amount, date } = transaction;
  return [
    payees.get(payee ?? '')?.name,
    transaction.imported_payee,
    accounts.get(account)?.name,
    categories.get(category ?? '')?.name,
    notes,
    toUnits(amount).toFixed(2),
    date,
  ]
    .join('\n')
    .toLowerCase();
}

function compareBy(
  { field, direction }: TransactionSort,
  { accounts, payees, categories }: ConditionContext,
): (a: Transaction, b: Transaction) => number {
  const textOf = (transaction: Transaction): string => {
    switch (field) {
      case 'payee':
        return payees.get(transaction.payee ?? '')?.name ?? '';
      case 'account':
        return accounts.get(transaction.account)?.name ?? '';
      case 'category':
        return categories.get(transaction.category ?? '')?.name ?? '';
      case 'notes':
        return transaction.notes ?? '';
      case 'cleared':
        return String(
          Number(transaction.cleared) + Number(transaction.reconciled),
        );
      default:
        return transaction.date;
    }
  };
  const factor = direction === 'ascending' ? 1 : -1;
  return (a, b) =>
    factor *
    (field === 'amount'
      ? a.amount - b.amount
      : textOf(a).localeCompare(textOf(b)));
}

export function queryTransactions(
  transactions: readonly Transaction[],
  query: TransactionQuery,
  context: ConditionContext,
  accounts: ReadonlyMap<string, Account>,
): TransactionList {
  const { conditions = [], conditionsOp = 'and', start, end } = query;
  const search = query.search?.trim().toLowerCase() ?? '';
  const matches = (transaction: Transaction & ConditionSubject) =>
    (query.scope !== 'uncategorized' ||
      Boolean(query.accountId) ||
      needsCategory(transaction, context)) &&
    (conditions.length === 0 ||
      matchesConditions(transaction, { conditions, conditionsOp }, context)) &&
    (search === '' || searchText(transaction, context).includes(search));

  const found: Transaction[] = [];
  let total = 0;
  for (const transaction of transactions) {
    const { date, amount, subtransactions } = transaction;
    if ((start && date < start) || (end && date > end)) continue;
    if (!inScope(transaction, query, accounts)) continue;
    if (matches(transaction)) {
      found.push(transaction);
      total += amount;
      continue;
    }
    const parts = subtransactions.filter(part =>
      matches({ ...part, parentNotes: transaction.notes }),
    );
    if (parts.length === 0) continue;
    found.push(transaction);
    total += sum(parts.map(part => part.amount));
  }
  return {
    transactions: query.sort
      ? found.sort(compareBy(query.sort, context))
      : found,
    total,
  };
}

export function totalsByAccount(
  transactions: readonly Transaction[],
): Map<string, AccountTotals> {
  const byAccount = (rows: readonly Transaction[]) =>
    sumBy(
      rows,
      ({ account }) => account,
      ({ amount }) => amount,
    );
  const cleared = byAccount(transactions.filter(row => row.cleared));
  return new Map(
    [...byAccount(transactions)].map(([account, balance]) => [
      account,
      {
        balance,
        cleared: cleared.get(account) ?? 0,
        uncleared: balance - (cleared.get(account) ?? 0),
      },
    ]),
  );
}

/** The balance after each transaction. Takes them newest first. */
export function runningBalances(
  transactions: readonly Transaction[],
): Map<string, number> {
  let balance = 0;
  return new Map(
    transactions
      .toReversed()
      .map(({ id, amount }) => [id, (balance += amount)]),
  );
}
