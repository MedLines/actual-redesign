import type { ConditionDraft } from './conditionFields';

import type { RuleConditionOp } from '@/data';

type ValueKind = 'one' | 'many' | 'range' | 'text' | 'none';
type DraftValue = ConditionDraft['value'];

function kindOf({ field, op }: ConditionDraft): ValueKind {
  switch (op) {
    case 'oneOf':
    case 'notOneOf':
      return 'many';
    case 'isbetween':
      return 'range';
    case 'onBudget':
    case 'offBudget':
      return 'none';
    case 'contains':
    case 'doesNotContain':
    case 'matches':
    case 'hasTags':
    case 'hasAnyTag':
    case 'hasNoneOfTags':
      return 'text';
    default:
      return field === 'notes' || field === 'imported_payee' ? 'text' : 'one';
  }
}

function firstOf(value: DraftValue): string | number | undefined {
  if (Array.isArray(value)) return value[0];
  if (value !== null && typeof value === 'object') {
    return 'num1' in value ? (value.num1 ?? undefined) : undefined;
  }
  return typeof value === 'boolean' ? undefined : (value ?? undefined);
}

function convert(value: DraftValue, to: ValueKind): DraftValue {
  const first = firstOf(value);
  switch (to) {
    case 'many':
      return first === undefined ? [] : [String(first)];
    case 'range':
      return { num1: first ?? null, num2: null };
    case 'none':
      return null;
    default:
      return first;
  }
}

/** Another comparison for the same field. Keeps the value while it still means something. */
export function changeComparison(
  condition: ConditionDraft,
  op: RuleConditionOp,
): ConditionDraft {
  const changed = { ...condition, op };
  const from = kindOf(condition);
  const to = kindOf(changed);
  if (from === to) return changed;
  // An id says nothing as a piece of text, and the other way round.
  const isLost =
    condition.field !== 'imported_payee' && (from === 'text' || to === 'text');
  return {
    ...changed,
    value: convert(isLost ? undefined : condition.value, to),
  };
}
