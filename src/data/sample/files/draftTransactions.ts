import type { Account } from '../../types';
import type { StoredTransaction } from '../document';
import { offBudgetIds } from '../lookups';

export type DraftPart = Pick<
  StoredTransaction,
  | 'id'
  | 'amount'
  | 'payee'
  | 'imported_payee'
  | 'category'
  | 'notes'
  | 'transfer_id'
>;

export type DraftTransaction = DraftPart &
  Pick<
    StoredTransaction,
    'account' | 'date' | 'cleared' | 'reconciled' | 'imported_id'
  > & { parts: DraftPart[] };

/**
 * Turns the transactions of a file into the ones of a budget. Both halves of a
 * transfer are in the file, so none is made here. A half that is missing
 * leaves the other one with its payee and without a link.
 */
export function storeTransactions(
  transactions: readonly DraftTransaction[],
  accounts: readonly Account[],
): StoredTransaction[] {
  const offBudget = offBudgetIds(accounts);
  const ids = new Set(
    transactions.flatMap(({ id, parts }) => [
      id,
      ...parts.map(part => part.id),
    ]),
  );
  return transactions.flatMap(({ parts, ...transaction }, index) => {
    const isSplit = parts.length > 0;
    const takesCategory = !offBudget.has(transaction.account);
    const link = ({ transfer_id }: DraftPart) =>
      transfer_id && ids.has(transfer_id) ? transfer_id : null;
    const whole: StoredTransaction = {
      ...transaction,
      category: takesCategory && !isSplit ? transaction.category : null,
      transfer_id: link(transaction),
      schedule: null,
      starting_balance_flag: false,
      sort_order: transactions.length - index,
      is_parent: isSplit,
      is_child: false,
      parent_id: null,
    };
    return [
      whole,
      ...parts.map((part, position): StoredTransaction => ({
        ...whole,
        ...part,
        payee: part.payee ?? whole.payee,
        category: takesCategory ? part.category : null,
        transfer_id: link(part),
        imported_id: null,
        sort_order: 0 - position,
        is_parent: false,
        is_child: true,
        parent_id: whole.id,
      })),
    ];
  });
}
