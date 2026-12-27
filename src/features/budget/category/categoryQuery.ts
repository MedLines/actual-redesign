import type { CategoryMonthRef } from '../shared/categoryMonth';

import type { Transaction, TransactionQuery } from '@/data';
import { sum } from '@/lib/money';
import { monthEnd, monthStart } from '@/lib/months';

/** The transactions of a category in a month. */
export function categoryQuery({ month, categoryId }: CategoryMonthRef) {
  return {
    conditions: [{ field: 'category', op: 'is', value: categoryId }],
    start: monthStart(month),
    end: monthEnd(month),
  } satisfies TransactionQuery;
}

/** How much of a transaction belongs to the category: all of it, or some of its parts. */
export function amountIn(transaction: Transaction, categoryId: string): number {
  if (!transaction.is_parent) return transaction.amount;
  return sum(
    transaction.subtransactions
      .filter(({ category }) => category === categoryId)
      .map(({ amount }) => amount),
  );
}
