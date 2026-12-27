import { runRules } from '../../rules/runRules';
import { createId } from '../collections';
import type { BudgetDocument, StoredTransaction } from '../document';
import { conditionContext, transferPayeeOf } from '../lookups';

import { toDraft } from './drafts';
import { runningRules } from './runningRules';

/** What a transfer looks like from the other account, with its rules run. */
export function otherHalfOf(
  transaction: StoredTransaction,
  account: string,
  document: BudgetDocument,
  sortOrder: number,
): StoredTransaction {
  const half: StoredTransaction = {
    ...transaction,
    id: createId(),
    account,
    amount: -transaction.amount,
    payee: transferPayeeOf(document, transaction.account)?.id ?? null,
    category: null,
    cleared: false,
    reconciled: false,
    imported_id: null,
    imported_payee: null,
    starting_balance_flag: false,
    transfer_id: transaction.id,
    sort_order: sortOrder,
    is_child: false,
    parent_id: null,
  };
  const { notes, cleared, schedule } = runRules(
    toDraft(half),
    runningRules(document),
    conditionContext(document, 'rule'),
  );
  return { ...half, notes, cleared, schedule };
}
