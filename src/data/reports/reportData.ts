import type { ConditionContext } from '../conditions/context';
import { matchesConditions } from '../conditions/matchesConditions';
import type {
  Account,
  CategoryGroup,
  FilterConditions,
  Payee,
  Tag,
  Transaction,
} from '../types';

import type { Weekday } from '@/lib/dates';

/** Everything the reports work with. */
export type ReportData = {
  today: string;
  firstDayOfWeek: Weekday;
  /** Oldest first. The parts of a split stand in for the whole. */
  transactions: readonly Transaction[];
  accounts: readonly Account[];
  categoryGroups: readonly CategoryGroup[];
  payees: readonly Payee[];
  tags: readonly Tag[];
  context: ConditionContext;
};

export type ReportFilter = Partial<FilterConditions>;

/** Takes transactions newest first, as the source gives them. */
export function transactionsForReports(
  transactions: readonly Transaction[],
): Transaction[] {
  return transactions
    .flatMap(transaction =>
      transaction.is_parent
        ? transaction.subtransactions.map(part => ({
            ...part,
            parentNotes: transaction.notes,
          }))
        : [transaction],
    )
    .toReversed();
}

export function filterTransactions(
  { transactions, context }: ReportData,
  { conditions = [], conditionsOp = 'and' }: ReportFilter,
): readonly Transaction[] {
  if (conditions.length === 0) return transactions;
  return transactions.filter(transaction =>
    matchesConditions(transaction, { conditions, conditionsOp }, context),
  );
}

export function isOnBudget(
  { account }: Pick<Transaction, 'account'>,
  { context }: ReportData,
): boolean {
  return context.accounts.get(account)?.offbudget === false;
}

/** The account on the other side of a transfer. */
export function transferAccountOf(
  { payee }: Pick<Transaction, 'payee'>,
  { context }: ReportData,
): string | null {
  return context.payees.get(payee ?? '')?.transfer_acct ?? null;
}

/** Money that only moves between accounts on the budget. */
export function staysOnBudget(
  transaction: Transaction,
  data: ReportData,
): boolean {
  const account = transferAccountOf(transaction, data);
  return account !== null && isOnBudget({ account }, data);
}
