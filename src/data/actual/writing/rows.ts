import type { Payee, Rule } from '../../types';

import { compareRows, hasChanges } from './compareRows';
import { writeTransactions } from './transactionRows';
import type { Change, Write, Writes } from './writes';

export async function writePayees({ send, before, after }: Change) {
  const changes = compareRows<Payee>(before.payees, after.payees);
  // Its type leaves out that most payees have no account.
  if (hasChanges(changes)) await send('payees-batch-change', changes as object);
}

export async function writeRules({ send, before, after }: Change) {
  const { added, updated, deleted } = compareRows<Rule>(
    before.rules,
    after.rules,
  );
  const changed = new Set([...added, ...updated].map(({ id }) => id));
  // Updating a rule that is not there makes it, with this id and a step to undo.
  for (const rule of after.rules.filter(({ id }) => changed.has(id))) {
    const answer = await send('rule-update', rule as never);
    if ('error' in answer) throw new Error('Actual refused the rule');
  }
  for (const { id } of deleted) await send('rule-delete', id);
}

/** Gives the engine the payees, rules and transactions that our own copy changed. */
export async function writeRows(change: Change): Promise<void> {
  await writePayees(change);
  await writeRules(change);
  await writeTransactions(change);
}

const rows = { run: writeRows, goesTogether: true } satisfies Partial<
  Write<never>
>;

/** Our own copy follows Actual here, so what it made is what is saved. */
export const rowWrites = {
  addTransactions: rows,
  importTransactions: rows,
  updateTransaction: rows,
  deleteTransaction: rows,
  mergeTransactions: rows,
  batchUpdateTransactions: rows,
  duplicateTransactions: rows,
  linkAsTransfer: rows,
  makeSplitTransaction: rows,
  unsplitTransactions: rows,
  applyRules: rows,
  repairTransactions: rows,
  createPayee: rows,
  updatePayee: rows,
  deletePayee: rows,
  learnPayeeNames: rows,
  createRule: rows,
  updateRule: rows,
  deleteRule: rows,
  applyRule: rows,
  mergePayees: {
    run: async ({ send }, targetId, mergeIds) => {
      await send('payees-merge', { targetId, mergeIds });
    },
  },
} satisfies Writes;
