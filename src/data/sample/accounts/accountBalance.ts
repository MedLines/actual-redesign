import type { BudgetDocument } from '../document';

import { sum } from '@/lib/money';

export function accountBalance(
  { transactions }: BudgetDocument,
  accountId: string,
  cutoff = '9999-12-31',
): number {
  return sum(
    transactions
      .filter(
        ({ account, is_parent, date }) =>
          account === accountId && !is_parent && date <= cutoff,
      )
      .map(({ amount }) => amount),
  );
}
