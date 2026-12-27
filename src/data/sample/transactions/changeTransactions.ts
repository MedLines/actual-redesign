import type { TransactionChanges } from '../../source/transactions';
import type { BudgetDocument, DeletedImport } from '../document';

import { learnCategories } from './learnCategories';
import { PayeeNames } from './payeeNames';
import { TransactionEditor } from './TransactionEditor';

function learnsCategories({ preferences }: BudgetDocument): boolean {
  return preferences['learn-categories'] !== 'false';
}

function deletedImportsIn(
  document: BudgetDocument,
  ids: readonly string[],
): DeletedImport[] {
  const deleted = new Set(ids);
  return document.transactions.flatMap(({ id, account, imported_id }) =>
    imported_id && deleted.has(id) ? [{ account, imported_id }] : [],
  );
}

export function changeTransactions(
  document: BudgetDocument,
  { updated = [], deleted = [] }: TransactionChanges,
  { learns = learnsCategories(document) }: { learns?: boolean } = {},
): BudgetDocument {
  const payees = new PayeeNames(document);
  const resolved = updated.map(({ payee_name: name, ...fields }) =>
    name === undefined ? fields : { ...fields, payee: payees.idFor(name) },
  );
  const usedPayees = resolved.flatMap(({ payee, subtransactions = [] }) => [
    payee ?? null,
    ...subtransactions.map(part => part.payee ?? null),
  ]);
  const editor = new TransactionEditor(payees.addUsed(document, usedPayees));
  const movesOtherHalf = document.preferences['sync-transfer-date'] === 'true';
  for (const { id, ...fields } of resolved) {
    editor.update(id, fields);
    const { transfer_id: otherId } = editor.get(id);
    if (movesOtherHalf && fields.date && otherId) {
      editor.update(otherId, { date: fields.date });
    }
  }
  for (const id of deleted) editor.remove(id);

  const deletedImports = deletedImportsIn(document, deleted);
  const changed = editor.finish();
  const next =
    deletedImports.length === 0
      ? changed
      : {
          ...changed,
          deletedImports: [...changed.deletedImports, ...deletedImports],
        };
  const recategorized = updated
    .filter(({ category, subtransactions }) => category || subtransactions)
    .map(({ id }) => id);
  return learns ? learnCategories(next, recategorized) : next;
}
