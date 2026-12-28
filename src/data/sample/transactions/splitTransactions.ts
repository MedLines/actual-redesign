import { BudgetSourceError } from '../../BudgetSourceError';
import { findById } from '../collections';
import type { BudgetDocument, StoredTransaction } from '../document';
import { joinSplits } from '../lookups';

import { TransactionEditor } from './TransactionEditor';

import { sum } from '@/lib/money';

/**
 * Makes transactions the parts of a new split. Follows
 * onMakeAsSplitTransaction in Actual's
 * packages/desktop-client/src/components/accounts/Account.tsx.
 */
export function makeSplitTransaction(
  document: BudgetDocument,
  ids: readonly string[],
): { document: BudgetDocument; id: string } {
  const parts = ids.map(id => findById(document.transactions, id));
  const [first] = parts;
  const canJoin = parts.every(
    ({ date, account, is_parent, is_child, reconciled }) =>
      date === first?.date &&
      account === first.account &&
      !is_parent &&
      !is_child &&
      !reconciled,
  );
  if (!first || !canJoin) {
    throw new BudgetSourceError(
      'invalid-value',
      'A split is made of open transactions of one day and account',
    );
  }
  const cleared = parts.every(part => part.cleared);
  const editor = new TransactionEditor(document);
  const id = editor.insert({
    account: first.account,
    date: first.date,
    amount: sum(parts.map(({ amount }) => amount)),
    payee: null,
    category: null,
    notes: null,
    cleared,
    reconciled: false,
    imported_id: null,
    imported_payee: null,
    transfer_id: null,
    schedule: null,
    starting_balance_flag: false,
    is_parent: true,
    is_child: false,
    parent_id: null,
  });
  const joined = editor.finish();
  const toPart = (transaction: StoredTransaction): StoredTransaction => {
    const index = ids.indexOf(transaction.id);
    return index === -1
      ? transaction
      : {
          ...transaction,
          cleared,
          is_child: true,
          parent_id: id,
          sort_order: 0 - index,
        };
  };
  return {
    document: { ...joined, transactions: joined.transactions.map(toPart) },
    id,
  };
}

/**
 * Lets the parts of splits stand on their own. Follows
 * makeAsNonChildTransactions in Actual's
 * packages/loot-core/src/shared/transactions.ts. Not in Actual: the first part
 * takes the bank's id of the whole, so the bank does not bring it in again.
 */
export function unsplitTransactions(
  document: BudgetDocument,
  ids: readonly string[],
): { document: BudgetDocument; ids: string[] } {
  const transactions = joinSplits(document.transactions);
  const wholes = new Map(ids.map(id => [id, findById(transactions, id)]));
  const splits = [...wholes.values()];
  if (splits.some(({ subtransactions }) => subtransactions.length === 0)) {
    throw new BudgetSourceError('invalid-value', 'Only a split has parts');
  }
  const standAlone = (part: StoredTransaction): StoredTransaction => {
    const whole = wholes.get(part.parent_id ?? '');
    if (!whole) return part;
    const place = whole.subtransactions.findIndex(({ id }) => id === part.id);
    const bank = place === 0 && part.imported_id === null ? whole : part;
    return {
      ...part,
      imported_id: bank.imported_id,
      imported_payee: bank.imported_payee,
      // Where the whole was, and still in the order they had there.
      sort_order: whole.sort_order - place / 1000,
      starting_balance_flag: false,
      is_child: false,
      parent_id: null,
    };
  };
  return {
    document: {
      ...document,
      transactions: document.transactions
        .filter(({ id }) => !wholes.has(id))
        .map(standAlone),
    },
    ids: splits.flatMap(({ subtransactions }) =>
      subtransactions.map(({ id }) => id),
    ),
  };
}
