import { type TransactionList, useTransactions } from '@/data';
import { monthEnd, monthStart } from '@/lib/months';

/** The transactions of a month that still need a category, or `null` when there are none. */
export function useUncategorized(month: string): TransactionList | null {
  const { data: list } = useTransactions({
    scope: 'uncategorized',
    start: monthStart(month),
    end: monthEnd(month),
  });
  return list && list.transactions.length > 0 ? list : null;
}
