import type { ImportChanges, ImportedFields } from '../../types';
import type { StoredTransaction } from '../document';

import type { PayeeNames } from './payeeNames';

/** What came of a new transaction, once names and rules had their say. */
export function importedFields(
  { date, amount, payee, category, notes, cleared }: StoredTransaction,
  payees: PayeeNames,
): ImportedFields {
  return {
    date,
    amount,
    payee: payees.isMissing(payee) ? null : payee,
    payee_name: payees.nameOf(payee),
    category,
    notes,
    cleared,
  };
}

const comparedFields = [
  'date',
  'category',
  'notes',
  'cleared',
  'imported_id',
  'imported_payee',
] as const;

export function changedFields(
  before: StoredTransaction,
  after: StoredTransaction,
  payees: PayeeNames,
): ImportChanges {
  const changes: ImportChanges = Object.fromEntries(
    comparedFields
      .filter(field => before[field] !== after[field])
      .map(field => [field, after[field]]),
  );
  if (before.payee === after.payee) return changes;
  return {
    ...changes,
    payee: payees.isMissing(after.payee) ? null : after.payee,
    payee_name: payees.nameOf(after.payee),
  };
}
