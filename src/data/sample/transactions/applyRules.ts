import type { RuleDraft } from '../../rules/applyActions';
import { runRules } from '../../rules/runRules';
import type {
  SubtransactionUpdate,
  Transaction,
  TransactionUpdate,
} from '../../types';
import { findById } from '../collections';
import type { BudgetDocument } from '../document';
import { conditionContext, joinSplits } from '../lookups';

import { changeTransactions } from './changeTransactions';
import { toDraft } from './drafts';
import { runningRules } from './runningRules';

/** What a rule can change, besides the parts of a split. */
const ruleFields = [
  'account',
  'date',
  'amount',
  'payee',
  'category',
  'notes',
  'cleared',
  'schedule',
] as const;

/** Parts that are there stay, with what the rules say nothing about. */
function partsAfter(
  before: Transaction,
  { payee, subtransactions }: RuleDraft,
): SubtransactionUpdate[] {
  return subtransactions.map((part, index) => {
    const existing = before.subtransactions[index];
    if (!existing) return part;
    return {
      id: existing.id,
      amount: part.amount,
      payee: part.payee === payee ? existing.payee : part.payee,
      category: part.category ?? existing.category,
      notes: part.notes ?? existing.notes,
    };
  });
}

function changesIn(before: Transaction, after: RuleDraft): TransactionUpdate {
  const changed = ruleFields.filter(field => before[field] !== after[field]);
  return {
    ...Object.fromEntries(changed.map(field => [field, after[field]])),
    ...(after.payee_name === null ? {} : { payee_name: after.payee_name }),
    ...(after.subtransactions.length === 0
      ? {}
      : { subtransactions: partsAfter(before, after) }),
  };
}

function isSame(before: Transaction, after: Transaction | undefined): boolean {
  const parts = before.subtransactions;
  return (
    after !== undefined &&
    ruleFields.every(field => before[field] === after[field]) &&
    parts.length === after.subtransactions.length &&
    parts.every((part, index) => isSame(part, after.subtransactions[index]))
  );
}

const withParts = (document: BudgetDocument): Transaction[] =>
  joinSplits(document.transactions).flatMap(row => [
    row,
    ...row.subtransactions,
  ]);

/**
 * Runs every rule on transactions that are in the budget. Follows onRunRules in
 * Actual's packages/desktop-client/src/components/accounts/Account.tsx.
 */
export function applyRules(
  document: BudgetDocument,
  ids: readonly string[],
): { document: BudgetDocument; ids: string[] } {
  const context = conditionContext(document, 'rule');
  const transactions = withParts(document);
  const results = ids.map(id => {
    const before = findById(transactions, id);
    const after = runRules(toDraft(before), runningRules(document), context);
    return {
      before,
      changes: changesIn(before, after),
      deletes: after.isDeleted,
    };
  });
  const applied = changeTransactions(
    document,
    {
      updated: results
        .filter(
          ({ changes, deletes }) => !deletes && Object.keys(changes).length > 0,
        )
        .map(({ before, changes }) => ({ ...changes, id: before.id })),
      deleted: results
        .filter(({ deletes }) => deletes)
        .map(({ before }) => before.id),
    },
    { learns: false },
  );
  const byId = new Map(withParts(applied).map(row => [row.id, row]));
  const changed = results
    .filter(({ before }) => !isSame(before, byId.get(before.id)))
    .map(({ before }) => before.id);
  return { document: changed.length > 0 ? applied : document, ids: changed };
}
