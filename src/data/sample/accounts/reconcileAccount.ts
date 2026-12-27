import { updateById } from '../collections';
import type { BudgetDocument } from '../document';
import { addTransactions } from '../transactions/addTransactions';

import { sum } from '@/lib/money';

export function reconcileAccount(
  document: BudgetDocument,
  id: string,
  statementBalance: number,
  today: string,
): BudgetDocument {
  const rows = document.transactions.filter(({ account }) => account === id);
  const cleared = rows.filter(row => row.cleared && !row.is_parent);
  const difference =
    statementBalance - sum(cleared.map(({ amount }) => amount));
  const adjusted =
    difference === 0
      ? document
      : addTransactions(document, id, [
          {
            date: today,
            amount: difference,
            cleared: true,
            notes: 'Reconciliation balance adjustment',
          },
        ]).document;
  return {
    ...adjusted,
    transactions: adjusted.transactions.map(row =>
      row.account === id && row.cleared && !row.reconciled
        ? { ...row, reconciled: true }
        : row,
    ),
    accounts: updateById(adjusted.accounts, id, {
      last_reconciled: String(new Date(`${today}T12:00`).getTime()),
    }),
  };
}
