import { useMemo } from 'react';

import {
  type Payee,
  type PayeeUsage,
  type Transaction,
  usePayees,
  usePayeeUsage,
  useTransactions,
} from '@/data';
import { addUp, type MoneyTotals } from '@/features/shared';
import { groupBy } from '@/lib/collections';
import { sum } from '@/lib/money';

export type PayeeWithTotals = Payee &
  MoneyTotals & {
    ruleCount: number;
    /** No transaction, part of a split, rule or schedule has it, so it can go. */
    isUnused: boolean;
    transactions: Transaction[];
    /** The category most of its transactions have. */
    usualCategory: string | null;
  };

function mostUsedCategory(transactions: readonly Transaction[]): string | null {
  const categories = transactions
    .flatMap(transaction =>
      transaction.is_parent ? transaction.subtransactions : [transaction],
    )
    .flatMap(({ category }) => (category ? [category] : []));
  const [mostUsed] = [...groupBy(categories, category => category)].sort(
    ([, a], [, b]) => b.length - a.length,
  );
  return mostUsed?.[0] ?? null;
}

/** Each payee's share of a split, whose parts can have payees of their own. */
function sharesOf(transaction: Transaction): Transaction[] {
  if (!transaction.is_parent) return [transaction];
  const byPayee = groupBy(
    transaction.subtransactions,
    part => part.payee ?? transaction.payee,
  );
  return [...byPayee].map(([payee, subtransactions]) => ({
    ...transaction,
    payee,
    amount: sum(subtransactions.map(({ amount }) => amount)),
    subtransactions,
  }));
}

function withTotals(
  payees: readonly Payee[],
  transactions: readonly Transaction[],
  usage: ReadonlyMap<string, PayeeUsage>,
): PayeeWithTotals[] {
  // What an account held when it was added was never paid to anyone.
  const opening = transactions.filter(row => row.starting_balance_flag);
  const payments = transactions.filter(row => !row.starting_balance_flag);
  const openingPayees = new Set(opening.map(({ payee }) => payee));
  const byPayee = groupBy(payments.flatMap(sharesOf), ({ payee }) => payee);
  return payees
    .filter(
      ({ id, transfer_acct }) =>
        transfer_acct === null && (byPayee.has(id) || !openingPayees.has(id)),
    )
    .map(payee => {
      const own = byPayee.get(payee.id) ?? [];
      const { transactionCount = 0, ruleCount = 0 } = usage.get(payee.id) ?? {};
      return {
        ...payee,
        ...addUp(own),
        ruleCount,
        isUnused: transactionCount + ruleCount === 0,
        transactions: own,
        usualCategory: mostUsedCategory(own),
      };
    });
}

/** Everyone you pay or get paid by, with what their transactions add up to. */
export function usePayeeTotals() {
  const payees = usePayees();
  const transactions = useTransactions();
  const usage = usePayeeUsage();
  const data = useMemo(
    () =>
      payees.data && transactions.data && usage.data
        ? withTotals(payees.data, transactions.data.transactions, usage.data)
        : undefined,
    [payees.data, transactions.data, usage.data],
  );
  return {
    data,
    isError: payees.isError || transactions.isError || usage.isError,
    refetch: () => {
      void payees.refetch();
      void transactions.refetch();
      void usage.refetch();
    },
  };
}
