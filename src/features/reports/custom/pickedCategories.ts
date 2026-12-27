import type { FilterConditions, NewCustomReport, RuleCondition } from '@/data';

type LeftOut = {
  /** The categories that do not count. */
  categoryIds: readonly string[];
  hasTransfers: boolean;
};

const isNoTransfer = ({ field, op, value }: RuleCondition) =>
  field === 'transfer' && op === 'is' && value === false;

/** Filters that match any of a list cannot leave anything out. */
export function canLeaveOut({ conditions, conditionsOp }: FilterConditions) {
  return conditionsOp === 'and' || conditions.length < 2;
}

/**
 * The categories and the transfers that a report leaves out are filters too.
 * This takes them apart from those someone added.
 */
export function readLeftOut(filters: FilterConditions): LeftOut & {
  own: FilterConditions['conditions'];
} {
  const { conditions } = filters;
  if (!canLeaveOut(filters)) {
    return { categoryIds: [], hasTransfers: true, own: conditions };
  }
  const [first, ...rest] = conditions;
  const hasCategories = first?.field === 'category' && first.op === 'notOneOf';
  const others = hasCategories ? rest : conditions;
  return {
    categoryIds: hasCategories ? first.value : [],
    hasTransfers: !others.some(isNoTransfer),
    own: others.filter(condition => !isNoTransfer(condition)),
  };
}

export function withLeftOut(
  { categoryIds, hasTransfers }: LeftOut,
  filters: FilterConditions,
): Pick<NewCustomReport, 'conditions' | 'conditionsOp'> {
  const leftOut: RuleCondition[] = [];
  if (categoryIds.length > 0) {
    leftOut.push({
      field: 'category',
      op: 'notOneOf',
      value: [...categoryIds],
    });
  }
  if (!hasTransfers) {
    leftOut.push({ field: 'transfer', op: 'is', value: false });
  }
  return leftOut.length === 0 || !canLeaveOut(filters)
    ? filters
    : { conditions: [...leftOut, ...filters.conditions], conditionsOp: 'and' };
}
