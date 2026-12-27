import type { NewTransaction, Transaction } from '../../types';
import type { BudgetDocument } from '../document';
import { joinSplits } from '../lookups';

import { addTransactions } from './addTransactions';

/** A copy that still has to be cleared, unknown to the bank. */
function asNewTransaction(transaction: Transaction): NewTransaction {
  const { date, amount, payee, category, notes, subtransactions } = transaction;
  return {
    date,
    amount,
    payee,
    category,
    notes,
    cleared: false,
    subtransactions: subtransactions.map(part => ({
      amount: part.amount,
      payee: part.payee,
      category: part.category,
      notes: part.notes,
    })),
  };
}

export function duplicateTransactions(
  document: BudgetDocument,
  ids: readonly string[],
): { document: BudgetDocument; ids: string[] } {
  const wanted = new Set(ids);
  const withoutRules = { ...document, rules: [] };
  const originals = joinSplits(document.transactions).filter(({ id }) =>
    wanted.has(id),
  );
  let copy: BudgetDocument = withoutRules;
  const copies: string[] = [];
  for (const original of originals) {
    const added = addTransactions(copy, original.account, [
      asNewTransaction(original),
    ]);
    copy = added.document;
    copies.push(...added.ids);
  }
  return { document: { ...copy, rules: document.rules }, ids: copies };
}
