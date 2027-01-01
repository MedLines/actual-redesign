import type {
  AmountOptions,
  DateRange,
  NumberRange,
  RecurConfig,
  RuleCondition,
  RuleConditionField,
  RuleConditionOp,
} from '@/data';

/** The two ends of a range while they are being typed. */
export type RangeDraft = {
  num1: string | number | null;
  num2: string | number | null;
};

/** A condition while it is being made. `isConditionComplete` turns it into a `RuleCondition`. */
export type ConditionDraft = {
  field: RuleConditionField;
  op: RuleConditionOp;
  /**
   * Missing until something is chosen. `null` stands for nothing, as in
   * "Category is nothing".
   */
  value?:
    | string
    | number
    | boolean
    | string[]
    | NumberRange
    | DateRange
    | RangeDraft
    | RecurConfig
    | null;
  options?: AmountOptions;
};

/** What a person picks as the field. Money in and out are choices of their own. */
export type ConditionFieldId =
  | RuleConditionField
  | 'amount-inflow'
  | 'amount-outflow';

export const ruleFields: readonly ConditionFieldId[] = [
  'payee',
  'imported_payee',
  'notes',
  'amount',
  'amount-inflow',
  'amount-outflow',
  'category',
  'category_group',
  'account',
  'account_group',
  'date',
  'cleared',
];

export const filterFields: readonly ConditionFieldId[] = [
  'date',
  'payee',
  'category',
  'category_group',
  'account',
  'account_group',
  'notes',
  'amount',
  'amount-inflow',
  'amount-outflow',
  'transfer',
  'cleared',
  'reconciled',
];

const namedComparisons: readonly RuleConditionOp[] = [
  'is',
  'isNot',
  'oneOf',
  'notOneOf',
  'contains',
  'doesNotContain',
  'matches',
];

/** The comparisons Actual allows for a field, the usual one first. */
export function comparisonsFor(
  field: RuleConditionField,
): readonly RuleConditionOp[] {
  switch (field) {
    case 'account':
      return [...namedComparisons, 'onBudget', 'offBudget'];
    case 'notes':
      return [
        'contains',
        'doesNotContain',
        'is',
        'isNot',
        'matches',
        'hasTags',
        'hasAnyTag',
        'hasNoneOfTags',
      ];
    case 'amount':
      return ['is', 'isapprox', 'isbetween', 'gt', 'gte', 'lt', 'lte'];
    case 'date':
      return ['is', 'isapprox', 'isbetween', 'lt', 'lte', 'gt', 'gte'];
    case 'cleared':
    case 'reconciled':
    case 'transfer':
    case 'saved':
      return ['is'];
    default:
      return namedComparisons;
  }
}

export function fieldIdOf({
  field,
  options,
}: Pick<ConditionDraft, 'field' | 'options'>): ConditionFieldId {
  if (field === 'amount' && options?.inflow) return 'amount-inflow';
  if (field === 'amount' && options?.outflow) return 'amount-outflow';
  return field;
}

export function newCondition(fieldId: ConditionFieldId): ConditionDraft {
  switch (fieldId) {
    case 'amount-inflow':
      return { field: 'amount', op: 'is', options: { inflow: true } };
    case 'amount-outflow':
      return { field: 'amount', op: 'is', options: { outflow: true } };
    case 'cleared':
    case 'reconciled':
    case 'transfer':
      return { field: fieldId, op: 'is', value: true };
    default:
      return { field: fieldId, op: comparisonsFor(fieldId)[0] ?? 'is' };
  }
}

const isFilled = (value: string | number | null) =>
  value !== null && value !== '';

/** Whether everything the condition needs is there, so that it can be used. */
export function isConditionComplete(
  condition: ConditionDraft,
): condition is RuleCondition {
  const { op, value } = condition;
  if (op === 'onBudget' || op === 'offBudget') return true;
  if (value === undefined || value === '') return false;
  if (value === null) return op === 'is' || op === 'isNot';
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object' && 'num1' in value) {
    return isFilled(value.num1) && isFilled(value.num2);
  }
  return true;
}
