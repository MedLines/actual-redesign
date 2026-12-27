import type { Transaction } from '@/data';
import { sumBy } from '@/lib/collections';
import { sum } from '@/lib/money';
import { monthOf } from '@/lib/months';

/** Money that went to a category. Negative when it came back. */
export type Purchase = {
  day: string;
  categoryId: string;
  payeeId: string | null;
  amount: number;
};

/** What the transactions spent, with each part of a split on its own. */
export function purchasesOf(
  transactions: readonly Transaction[],
  counts: { accountIds: ReadonlySet<string>; categoryIds: ReadonlySet<string> },
): Purchase[] {
  return transactions
    .filter(({ account }) => counts.accountIds.has(account))
    .flatMap(transaction =>
      transaction.is_parent
        ? transaction.subtransactions.map(part => ({
            ...part,
            payee: part.payee ?? transaction.payee,
          }))
        : [transaction],
    )
    .flatMap(({ date, category, payee, amount }) =>
      category !== null && counts.categoryIds.has(category)
        ? [
            {
              day: date,
              categoryId: category,
              payeeId: payee,
              amount: 0 - amount,
            },
          ]
        : [],
    );
}

const amountOf = ({ amount }: Purchase) => amount;

export function totalOf(purchases: readonly Purchase[]): number {
  return sum(purchases.map(amountOf));
}

export function byMonth(purchases: readonly Purchase[]): Map<string, number> {
  return sumBy(purchases, ({ day }) => monthOf(day), amountOf);
}

export function byCategory(
  purchases: readonly Purchase[],
): Map<string, number> {
  return sumBy(purchases, ({ categoryId }) => categoryId, amountOf);
}
