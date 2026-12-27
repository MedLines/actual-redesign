import type { TransactionNames } from '../shared/useTransactionNames';

import type { ChangeableField } from './changeableFields';

import type { Transaction, TransactionUpdate } from '@/data';

export type NotesMode = 'replace' | 'before' | 'after';

/** The new value for one field of several transactions. */
export type BulkValue =
  | { field: 'date'; value: string | null }
  | { field: 'account' | 'payee' | 'category'; value: string | null }
  | { field: 'notes'; value: string; mode: NotesMode }
  | { field: 'amount'; value: number | null };

/** Some transactions cannot take the value: a split has no category of its own. */
export function canChange(
  transaction: Transaction,
  field: ChangeableField,
  { categoryKind, payeeOf }: TransactionNames,
): boolean {
  if (field === 'amount') return !transaction.is_parent;
  if (field === 'category') return categoryKind(transaction) === 'category';
  if (field === 'payee') {
    return !payeeOf(transaction.payee)?.transfer_acct;
  }
  return true;
}

function newNotes(
  before: string | null,
  { value, mode }: Extract<BulkValue, { field: 'notes' }>,
): string | null {
  const parts = {
    replace: [value],
    before: [value, before],
    after: [before, value],
  }[mode];
  return parts.filter(Boolean).join(' ').trim() || null;
}

export function bulkUpdate(
  transaction: Transaction,
  change: BulkValue,
): TransactionUpdate {
  switch (change.field) {
    case 'date':
      return { date: change.value ?? transaction.date };
    case 'account':
      return { account: change.value ?? transaction.account };
    case 'amount':
      return { amount: change.value ?? transaction.amount };
    case 'notes':
      return { notes: newNotes(transaction.notes, change) };
    default:
      return { [change.field]: change.value };
  }
}
