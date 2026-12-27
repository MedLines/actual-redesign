import type { RuleDraft } from '../../rules/applyActions';
import { runRules } from '../../rules/runRules';
import type { AddTransactionsOptions, NewTransaction } from '../../types';
import type { BudgetDocument, StoredTransaction } from '../document';
import { conditionContext } from '../lookups';

import { newDraft } from './drafts';
import { learnCategories } from './learnCategories';
import { PayeeNames } from './payeeNames';
import { runningRules } from './runningRules';
import { TransactionEditor } from './TransactionEditor';

type InsertedFields = Omit<StoredTransaction, 'id' | 'sort_order'>;

/** A finished draft as it goes into the budget. */
export function fieldsToInsert(
  draft: RuleDraft,
  importedId: string | null = null,
): InsertedFields {
  return {
    account: draft.account,
    date: draft.date,
    amount: draft.amount,
    payee: draft.payee,
    category: draft.category,
    notes: draft.notes,
    cleared: draft.cleared,
    reconciled: draft.reconciled,
    imported_id: importedId,
    imported_payee: draft.imported_payee,
    transfer_id: null,
    schedule: draft.schedule,
    starting_balance_flag: false,
    is_parent: false,
    is_child: false,
    parent_id: null,
  };
}

type AddedTransactions = { document: BudgetDocument; ids: string[] };

export function addTransactions(
  document: BudgetDocument,
  accountId: string,
  transactions: readonly NewTransaction[],
  {
    learnCategories: learns = false,
    runTransfers = true,
    runRules: usesRules = true,
  }: AddTransactionsOptions = {},
): AddedTransactions {
  const payees = new PayeeNames(document);
  const given = transactions.map(transaction => ({
    draft: newDraft(accountId, {
      ...transaction,
      payee: transaction.payee ?? payees.idFor(transaction.payee_name),
      imported_payee:
        transaction.imported_payee ??
        (usesRules ? transaction.payee_name?.trim() : null) ??
        null,
    }),
    importedId: transaction.imported_id ?? null,
  }));
  const context = conditionContext(payees.addAll(document), 'rule');
  const drafts = given
    .map(({ draft, importedId }) => {
      const result = usesRules
        ? runRules(draft, runningRules(document), context)
        : draft;
      return {
        draft: result.payee_name
          ? { ...result, payee: payees.idFor(result.payee_name) }
          : result,
        importedId,
      };
    })
    .filter(({ draft }) => !draft.isDeleted);

  const withPayees = payees.addUsed(
    document,
    drafts.flatMap(({ draft }) => [
      draft.payee,
      ...draft.subtransactions.map(part => part.payee ?? null),
    ]),
  );
  const editor = new TransactionEditor(withPayees, { runTransfers });
  // The first of a file goes on top, so it is added last.
  const ids = drafts
    .toReversed()
    .map(({ draft, importedId }) =>
      editor.insert(fieldsToInsert(draft, importedId), draft.subtransactions),
    )
    .toReversed();
  const added = editor.finish();
  return { document: learns ? learnCategories(added, ids) : added, ids };
}
