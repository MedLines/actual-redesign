import { isTransfer, moneyIn, moneyOut } from '../../shared/transactionsBehind';

import type { FilterConditions, RuleCondition } from '@/data';

/** What a number is about. The filters of the report come on top of it. */
export type SummarySubject =
  | 'everything'
  | 'spending'
  | 'income'
  | `category/${string}`;

const onBudget: RuleCondition = {
  field: 'account',
  op: 'onBudget',
  value: null,
};
const presets = {
  spending: [moneyOut, onBudget, isTransfer(false)],
  income: [moneyIn, onBudget, isTransfer(false)],
};

const isSame = (a: RuleCondition, b: RuleCondition) =>
  a.field === b.field && a.op === b.op && a.value === b.value;

const without = (
  conditions: readonly RuleCondition[],
  taken: readonly RuleCondition[],
) =>
  conditions.filter(
    condition => !taken.some(other => isSame(other, condition)),
  );

export function conditionsOfSubject(subject: SummarySubject): RuleCondition[] {
  if (subject === 'everything') return [];
  if (subject === 'spending' || subject === 'income') return presets[subject];
  const value = subject.slice('category/'.length);
  return [{ field: 'category', op: 'is', value }];
}

/** Tells the subject and the filters apart, which are stored as one list. */
export function readSubject(
  conditions: readonly RuleCondition[] = [],
  conditionsOp: 'and' | 'or' = 'and',
): { subject: SummarySubject; own: RuleCondition[] } {
  if (conditionsOp === 'or') {
    return { subject: 'everything', own: [...conditions] };
  }
  for (const subject of ['spending', 'income'] as const) {
    const own = without(conditions, presets[subject]);
    if (conditions.length - own.length === presets[subject].length) {
      return { subject, own };
    }
  }
  const [first, ...rest] = conditions;
  return first?.field === 'category' &&
    first.op === 'is' &&
    typeof first.value === 'string'
    ? { subject: `category/${first.value}`, own: rest }
    : { subject: 'everything', own: [...conditions] };
}

/**
 * Puts the subject back in front of the filters when they change. Filters that
 * match any of a list cannot also ask for a subject, so then it goes.
 */
export function withSubject(
  subject: SummarySubject,
  onChange: (filters: FilterConditions) => void,
) {
  return ({ conditions, conditionsOp }: FilterConditions) => {
    if (conditionsOp === 'or' && conditions.length > 1) {
      onChange({ conditions, conditionsOp });
      return;
    }
    onChange({
      conditions: [...conditionsOfSubject(subject), ...conditions],
      conditionsOp: 'and',
    });
  };
}
