import type { ConditionSubject } from '../conditions/context';
import type {
  NewSubtransaction,
  RuleAction,
  SplitAmountAction,
} from '../types';

import { calculationOf } from './calculationOf';

/** A transaction on its way through the rules. */
export type RuleDraft = ConditionSubject & {
  schedule: string | null;
  /** Set by a rule that names a payee that may not exist yet. */
  payee_name: string | null;
  is_child: boolean;
  subtransactions: NewSubtransaction[];
  /** A rule asked for this transaction to be left out. */
  isDeleted: boolean;
};

type Editable = Pick<RuleDraft, 'notes' | 'amount' | 'payee' | 'category'>;

function editNotes(
  notes: string | null,
  { op, value }: Extract<RuleAction, { op: 'prepend-notes' | 'append-notes' }>,
): string {
  if (!notes) return value;
  return op === 'prepend-notes' ? value + notes : notes + value;
}

function applyToWhole(draft: RuleDraft, action: RuleAction): RuleDraft {
  switch (action.op) {
    case 'set':
      if (action.field === 'payee_name')
        return { ...draft, payee: null, payee_name: action.value };
      return {
        ...draft,
        [action.field]: action.value,
        // A payee picked later wins over a name from an earlier rule.
        ...(action.field === 'payee' && { payee_name: null }),
      };
    case 'link-schedule':
      return { ...draft, schedule: action.value };
    case 'prepend-notes':
    case 'append-notes':
      return { ...draft, notes: editNotes(draft.notes, action) };
    case 'delete-transaction':
      return { ...draft, isDeleted: true };
    case 'set-split-amount':
      return draft;
  }
}

function applyToPart(part: Editable, action: RuleAction): Editable {
  switch (action.op) {
    case 'set':
      return action.field === 'payee' ||
        action.field === 'category' ||
        action.field === 'notes' ||
        action.field === 'amount'
        ? { ...part, [action.field]: action.value }
        : part;
    case 'prepend-notes':
    case 'append-notes':
      return { ...part, notes: editNotes(part.notes, action) };
    case 'set-split-amount':
      return action.options.method === 'fixed-amount'
        ? { ...part, amount: action.value ?? 0 }
        : part;
    default:
      return part;
  }
}

function partIndexOf(action: RuleAction): number {
  return 'options' in action ? (action.options?.splitIndex ?? 0) : 0;
}

/**
 * Shares an amount out over percentages. When they cover everything the running
 * total is rounded, so that no cent gets lost.
 */
function sharePercents(
  amount: number,
  actions: SplitAmountAction[],
  coversAll: boolean,
): number[] {
  let percent = 0;
  let shared = 0;
  return actions.map(action => {
    const share = action.value ?? 0;
    if (!coversAll) return Math.round((amount * share) / 100);
    percent += share;
    const next = Math.round((amount * Math.min(percent, 100)) / 100) - shared;
    shared += next;
    return next;
  });
}

/**
 * Fixed amounts come first, percentages take their part of what is left, and
 * the remainder is shared equally. Follows execSplitActions in Actual's
 * packages/loot-core/src/server/rules/rule.ts.
 */
function shareAmounts(
  total: number,
  parts: Editable[],
  actions: SplitAmountAction[],
): Editable[] {
  const amounts = parts.map(part => part.amount);
  const left = () => total - amounts.reduce((sum, amount) => sum + amount, 0);
  const byMethod = (method: SplitAmountAction['options']['method']) =>
    actions.filter(({ options }) => options.method === method);
  const indexOf = (action: SplitAmountAction) => action.options.splitIndex - 1;

  const percents = byMethod('fixed-percent');
  const remainders = byMethod('remainder');
  const percentTotal = percents.reduce(
    (sum, { value }) => sum + (value ?? 0),
    0,
  );
  const coversAll =
    remainders.length === 0 &&
    Math.abs(percentTotal - 100) < 1e-9 &&
    new Set(percents.map(indexOf)).size === percents.length;
  const shares = sharePercents(left(), percents, coversAll);
  percents.forEach((action, index) => {
    amounts[indexOf(action)] = shares[index] ?? 0;
  });

  if (remainders.length > 0) {
    const share = Math.round(left() / remainders.length);
    for (const action of remainders) amounts[indexOf(action)] = share;
    const last = Math.max(...remainders.map(indexOf));
    amounts[last] = (amounts[last] ?? 0) + left();
  }
  return parts.map((part, index) => ({ ...part, amount: amounts[index] ?? 0 }));
}

function splitIntoParts(
  draft: RuleDraft,
  actions: RuleAction[],
  count: number,
): RuleDraft {
  const empty: Editable = {
    amount: 0,
    notes: null,
    payee: draft.payee,
    category: draft.category,
  };
  const parts = Array.from({ length: count }, (_, index) =>
    actions
      .filter(action => partIndexOf(action) === index + 1)
      .reduce(applyToPart, empty),
  );
  const amountActions = actions.filter(
    action => action.op === 'set-split-amount',
  );
  return {
    ...draft,
    category: null,
    is_parent: true,
    subtransactions: shareAmounts(draft.amount, parts, amountActions),
  };
}

/** Templates and formulas need Actual's own engine, so they are left out here. */
export function applyActions(
  draft: RuleDraft,
  allActions: readonly RuleAction[],
): RuleDraft {
  const actions = allActions.filter(action => calculationOf(action) === null);
  const whole = actions
    .filter(action => partIndexOf(action) === 0)
    .reduce(applyToWhole, draft);
  const partActions = actions.filter(action => partIndexOf(action) > 0);
  if (partActions.length === 0 || whole.is_child) return whole;
  const count = Math.max(...partActions.map(partIndexOf));
  return splitIntoParts(whole, partActions, count);
}
