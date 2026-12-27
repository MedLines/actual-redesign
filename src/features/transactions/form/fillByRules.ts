import {
  newPart,
  type PartDraft,
  signed,
  type TransactionDraft,
} from './transactionDraft';

import type { NewSubtransaction, NewTransaction } from '@/data';

/**
 * The fields a person changed. Those of a part start with its key, and `parts`
 * stands for a split that was made or changed by hand.
 */
export type TypedFields = ReadonlySet<string>;

export const partField = (key: string, field: keyof PartDraft) =>
  `${key}.${field}`;

/** A rule may add to a note, but only once, as the rules run again and again. */
function notesAfter(before: string, after: string): string {
  const index = after.indexOf(before);
  if (index === -1) return before;
  const start = after.slice(0, index);
  const end = after.slice(index + before.length);
  const hasBoth = before.startsWith(start) && before.endsWith(end);
  return hasBoth ? before : after;
}

/** Parts that a rule made keep following it, besides what was typed in them. */
function partsAfter(
  draft: TransactionDraft,
  result: NewTransaction,
  parts: readonly NewSubtransaction[],
  typed: TypedFields,
): PartDraft[] {
  return parts.map((part, index) => {
    const before = draft.parts[index] ?? newPart();
    const { key } = before;
    const isTyped = (field: keyof PartDraft) =>
      typed.has(partField(key, field));
    const payeeId = part.payee === result.payee ? null : (part.payee ?? null);
    return {
      key,
      payeeId: isTyped('payeeId') ? before.payeeId : payeeId,
      categoryId: isTyped('categoryId')
        ? before.categoryId
        : (part.category ?? null),
      notes: isTyped('notes') ? before.notes : (part.notes ?? ''),
      amount: isTyped('amount')
        ? before.amount
        : signed(part.amount, draft.direction) || null,
    };
  });
}

/**
 * Puts what the rules say into the fields that are empty, besides those a
 * person emptied. Follows shouldApplyRuleChange in Actual's
 * packages/desktop-client/src/components/transactions/table/utils.ts.
 */
export function fillByRules(
  draft: TransactionDraft,
  result: NewTransaction,
  typed: TypedFields,
): TransactionDraft {
  const isOpen = (field: keyof TransactionDraft) =>
    !draft[field] && !typed.has(field);
  const filled = { ...draft };
  if (isOpen('amount') && result.amount !== 0) {
    filled.direction = result.amount > 0 ? 'deposit' : 'payment';
    filled.amount = Math.abs(result.amount);
  }
  if (isOpen('payeeId')) filled.payeeId = result.payee ?? null;
  if (isOpen('cleared')) filled.cleared = result.cleared ?? false;
  if (isOpen('scheduleId')) filled.scheduleId = result.schedule ?? null;
  if (isOpen('notes')) {
    filled.notes = result.notes ?? '';
  } else if (draft.notes !== '') {
    filled.notes = notesAfter(draft.notes, result.notes ?? '');
  }

  const { subtransactions = [] } = result;
  const hasOwnCategory = draft.categoryId !== null && typed.has('categoryId');
  if (subtransactions.length > 0 && !typed.has('parts') && !hasOwnCategory) {
    filled.categoryId = null;
    filled.parts = partsAfter(filled, result, subtransactions, typed);
  } else if (isOpen('categoryId') && draft.parts.length === 0) {
    filled.categoryId = result.category ?? null;
  }
  return filled;
}
