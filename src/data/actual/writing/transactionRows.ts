import type { StoredTransaction } from '../../sample/document';

import { compareRows, hasChanges } from './compareRows';
import type { Change } from './writes';

/** What the parts of each split leave over, which Actual keeps on the whole. */
function differences(rows: readonly StoredTransaction[]): Map<string, number> {
  const left = new Map<string, number>();
  for (const { id, is_parent, amount } of rows) {
    if (is_parent) left.set(id, amount);
  }
  for (const { parent_id, amount } of rows) {
    const rest = parent_id === null ? undefined : left.get(parent_id);
    if (parent_id !== null && rest !== undefined) {
      left.set(parent_id, rest - amount);
    }
  }
  return left;
}

function toError(difference: number | undefined) {
  return difference
    ? { type: 'SplitTransactionError', version: 1, difference }
    : null;
}

/** Gives the engine the transactions as our own copy made them. */
export async function writeTransactions({ send, before, after }: Change) {
  if (before.transactions === after.transactions) return;
  const changes = compareRows(before.transactions, after.transactions);
  const old = differences(before.transactions);
  const now = differences(after.transactions);
  const added = changes.added.map(row => ({
    ...row,
    error: toError(now.get(row.id)),
  }));
  const isNew = new Set(added.map(({ id }) => id));
  const updated = new Map<string, Record<string, unknown>>(
    changes.updated.map(({ id, ...fields }) => [id, fields]),
  );
  const gone = new Set(changes.deleted.map(({ id }) => id));
  for (const id of new Set([...old.keys(), ...now.keys()])) {
    if (isNew.has(id) || gone.has(id)) continue;
    const difference = now.get(id) ?? 0;
    if ((old.get(id) ?? 0) === difference) continue;
    updated.set(id, { ...updated.get(id), error: toError(difference) });
  }
  for (const { id, parent_id } of before.transactions) {
    const fields = updated.get(id);
    // Deleting a whole takes its parts along, also one that stands alone now.
    const isLeft = fields && parent_id !== null && gone.has(parent_id);
    if (isLeft) updated.set(id, { ...fields, tombstone: false });
  }
  const batch = {
    added,
    updated: [...updated].map(([id, fields]) => ({ ...fields, id })),
    deleted: changes.deleted,
  };
  if (!hasChanges(batch)) return;
  // Both halves of a transfer are here already, and so is what was learned.
  const options = { learnCategories: false, runTransfers: false };
  await send('transactions-batch-update', {
    ...(batch as object),
    ...options,
  });
}
