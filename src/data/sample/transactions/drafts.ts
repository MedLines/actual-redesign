import type { RuleDraft } from '../../rules/applyActions';
import type { NewTransaction, Transaction } from '../../types';
import type { StoredTransaction } from '../document';

/** A stored transaction as the rules see it. */
export function toDraft(
  transaction: StoredTransaction | Transaction,
): RuleDraft {
  return {
    ...transaction,
    payee_name: null,
    subtransactions: [],
    isDeleted: false,
  };
}

/** A new transaction as the rules see it. */
export function newDraft(
  account: string,
  transaction: NewTransaction,
): RuleDraft {
  const { subtransactions = [] } = transaction;
  return {
    account,
    date: transaction.date,
    amount: transaction.amount,
    payee: transaction.payee ?? null,
    payee_name: null,
    category: transaction.category ?? null,
    notes: transaction.notes ?? null,
    cleared: transaction.cleared ?? true,
    reconciled: false,
    imported_payee: transaction.imported_payee ?? null,
    transfer_id: null,
    schedule: transaction.schedule ?? null,
    is_parent: subtransactions.length > 0,
    is_child: false,
    subtransactions,
    isDeleted: false,
  };
}
