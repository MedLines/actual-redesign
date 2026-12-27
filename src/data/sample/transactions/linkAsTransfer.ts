import { BudgetSourceError } from '../../BudgetSourceError';
import { findById } from '../collections';
import type { BudgetDocument } from '../document';

import { TransactionEditor } from './TransactionEditor';

export function linkAsTransfer(
  document: BudgetDocument,
  [firstId, secondId]: [string, string],
): BudgetDocument {
  const first = findById(document.transactions, firstId);
  const second = findById(document.transactions, secondId);
  const canLink =
    first.account !== second.account &&
    first.amount + second.amount === 0 &&
    [first, second].every(
      ({ transfer_id, is_parent }) => transfer_id === null && !is_parent,
    );
  if (!canLink) {
    throw new BudgetSourceError(
      'cannot-link-transfer',
      'A transfer is two opposite amounts in two accounts',
    );
  }
  const editor = new TransactionEditor(document);
  editor.link(firstId, secondId);
  return editor.finish();
}
