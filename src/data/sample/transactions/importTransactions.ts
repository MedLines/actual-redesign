import { runRules } from '../../rules/runRules';
import type {
  ImportCandidate,
  ImportOutcome,
  ImportTransactionsOptions,
  ImportTransactionsResult,
  PayeeNameNormalization,
  Transaction,
} from '../../types';
import type { BudgetDocument, StoredTransaction } from '../document';
import { conditionContext } from '../lookups';

import { fieldsToInsert } from './addTransactions';
import { changeTransactions } from './changeTransactions';
import { newDraft } from './drafts';
import { changedFields, importedFields } from './importOutcome';
import { findSimilar, type Incoming, pairUp } from './matchIncoming';
import { PayeeNames } from './payeeNames';
import { runningRules } from './runningRules';
import { TransactionEditor } from './TransactionEditor';

type ImportRules = {
  /**
   * Banks sometimes give one transaction two ids. For a linked account a
   * different id is therefore no proof of a different transaction.
   */
  strictIdChecking?: boolean;
  /** Take over the bank's date for transactions that exist. */
  updateDates?: boolean;
};

function toTitleCase(name: string): string {
  return name
    .toLowerCase()
    .replace(
      /(^|[\s\-(/])(\p{L})/gu,
      (_, before: string, letter: string) => before + letter.toUpperCase(),
    );
}

function normalizeName(
  name: string | null | undefined,
  normalization: PayeeNameNormalization,
): string | null {
  const trimmed = name?.trim();
  if (!trimmed) return null;
  return normalization === 'title-case' ? toTitleCase(trimmed) : trimmed;
}

type MergedFields = Pick<
  Transaction,
  'payee' | 'category' | 'notes' | 'cleared' | 'date'
> &
  Pick<Transaction, 'imported_id' | 'imported_payee'>;

/** What was filled in by hand stays, what is missing comes from the bank. */
function mergedFields(
  existing: StoredTransaction,
  { draft, candidate }: Incoming,
  updateDates: boolean,
): MergedFields {
  return {
    imported_id: candidate.imported_id ?? null,
    imported_payee: draft.imported_payee,
    payee: existing.payee || draft.payee,
    category: existing.is_parent ? null : existing.category || draft.category,
    notes: existing.notes || draft.notes,
    cleared: existing.cleared || draft.cleared,
    date: updateDates ? draft.date : existing.date,
  };
}

type ImportedTransactions = {
  document: BudgetDocument;
  result: ImportTransactionsResult;
};

export function importTransactions(
  document: BudgetDocument,
  accountId: string,
  candidates: readonly ImportCandidate[],
  options: ImportTransactionsOptions = {},
  { strictIdChecking = true, updateDates = false }: ImportRules = {},
): ImportedTransactions {
  const {
    defaultCleared = true,
    reimportDeleted = document.preferences[
      `sync-reimport-deleted-${accountId}`
    ] !== 'false',
    payeeNameNormalization = 'title-case',
  } = options;
  const payees = new PayeeNames(document);
  const existing = document.transactions.filter(
    ({ account }) => account === accountId,
  );
  const deletedIds = new Set(
    reimportDeleted
      ? []
      : document.deletedImports
          .filter(({ account }) => account === accountId)
          .map(({ imported_id }) => imported_id),
  );

  const given = candidates.map(candidate => {
    const name = normalizeName(candidate.payee_name, payeeNameNormalization);
    const draft = newDraft(accountId, {
      ...candidate,
      cleared: candidate.cleared ?? defaultCleared,
      payee: candidate.payee ?? payees.idFor(name),
      imported_payee: candidate.imported_payee?.trim() || name,
    });
    return { candidate, draft };
  });
  const context = conditionContext(payees.addAll(document), 'rule');
  const incoming = given.map(({ candidate, draft: unruled }): Incoming => {
    const importedId = candidate.imported_id ?? null;
    const draft = runRules(unruled, runningRules(document), context);
    const match = importedId
      ? existing.find(({ imported_id }) => imported_id === importedId)
      : undefined;
    return {
      candidate,
      draft: draft.payee_name
        ? { ...draft, payee: payees.idFor(draft.payee_name) }
        : draft,
      match: match ?? null,
      wasDeleted: !match && importedId !== null && deletedIds.has(importedId),
      similar: findSimilar(draft, importedId, existing, strictIdChecking),
    };
  });
  pairUp(incoming);

  const editor = new TransactionEditor(document);
  const added: string[] = [];
  const picks: { id: string; category: string | null }[] = [];
  const updated: string[] = [];
  const settle = (item: Incoming): ImportOutcome => {
    const { candidate, draft, match } = item;
    if (candidate.skipTransaction || draft.isDeleted) {
      return { status: 'skipped' };
    }
    if (match && !candidate.forceAddTransaction) {
      const existingTransaction = {
        ...match,
        subtransactions: [],
        error: null,
      };
      if (match.reconciled) {
        return { status: 'locked', existing: existingTransaction };
      }
      const fields = mergedFields(match, item, updateDates);
      const wanted = { ...match, ...fields };
      if (Object.keys(changedFields(match, wanted, payees)).length === 0) {
        return { status: 'unchanged', existing: existingTransaction };
      }
      editor.updateImported(match.id, fields);
      updated.push(match.id);
      return {
        status: 'updates',
        existing: existingTransaction,
        changes: changedFields(match, editor.get(match.id), payees),
      };
    }
    if (item.wasDeleted && !candidate.forceAddTransaction) {
      return { status: 'deleted' };
    }
    const { pickedCategory: category = draft.category } = candidate;
    const fields = fieldsToInsert(draft, candidate.imported_id ?? null);
    const id = editor.insert({ ...fields, category }, draft.subtransactions);
    added.push(id);
    if (candidate.pickedCategory !== undefined) picks.push({ id, category });
    return {
      status: 'new',
      transaction: importedFields(editor.get(id), payees),
    };
  };
  // The first of a file goes on top, so it is added last.
  const outcomes = incoming.toReversed().map(settle).toReversed();
  const imported = editor.finish();
  const withPayees = payees.addUsed(
    imported,
    imported.transactions.map(({ payee }) => payee),
  );
  return {
    // Learns from a picked category as from any that is changed by hand.
    document: changeTransactions(withPayees, { updated: picks }),
    result: { added: added.reverse(), updated: updated.reverse(), outcomes },
  };
}
