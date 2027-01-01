import type { RecurConfig } from './schedule';
import type { NewTransaction, TransactionUpdate } from './transaction';

export type RuleStage = 'pre' | null | 'post';
export type ConditionsOp = 'and' | 'or';

export type NumberRange = { num1: number; num2: number };
export type DateRange = { num1: string; num2: string };

type IdOp = 'is' | 'isNot';
type ListOp = 'oneOf' | 'notOneOf';
type TextOp = 'contains' | 'doesNotContain' | 'matches';
type CompareOp = 'gt' | 'gte' | 'lt' | 'lte';

export type NamedField =
  | 'account'
  | 'account_group'
  | 'category'
  | 'category_group'
  | 'payee'
  | 'imported_payee';

export type FlagField = 'cleared' | 'reconciled' | 'transfer';

export type AmountOptions = {
  /** Only money in, compared as a positive number. */
  inflow?: boolean;
  /** Only money out, compared as a positive number. */
  outflow?: boolean;
};

export type RuleCondition =
  | { field: NamedField; op: IdOp; value: string | null }
  | { field: NamedField; op: ListOp; value: string[] }
  | { field: NamedField; op: TextOp; value: string }
  | { field: 'account'; op: 'onBudget' | 'offBudget'; value: null }
  | { field: 'notes'; op: IdOp; value: string | null }
  | {
      field: 'notes';
      op: TextOp | 'hasTags' | 'hasAnyTag' | 'hasNoneOfTags';
      value: string;
    }
  | {
      field: 'amount';
      op: 'is' | 'isapprox' | CompareOp;
      value: number;
      options?: AmountOptions;
    }
  | {
      field: 'amount';
      op: 'isbetween';
      value: NumberRange;
      options?: AmountOptions;
    }
  /** The value of `is` and `isapprox` may also be a month, a year or a recurrence. */
  | { field: 'date'; op: 'is' | 'isapprox'; value: string | RecurConfig }
  | { field: 'date'; op: CompareOp; value: string }
  | { field: 'date'; op: 'isbetween'; value: DateRange }
  | { field: FlagField; op: 'is'; value: boolean }
  /** The id of a saved filter, whose conditions are used in its place. */
  | { field: 'saved'; op: 'is'; value: string };

export type RuleConditionField = RuleCondition['field'];
export type RuleConditionOp = RuleCondition['op'];

/** 0 or missing means the whole transaction, 1 the first part, and so on. */
type SplitOptions = { splitIndex?: number };

/** What works the value out when the rule runs, in place of `value`. */
type SetOptions = SplitOptions & {
  /** Handlebars, `{{payee_name}} {{date}}`. */
  template?: string;
  /** Like in a spreadsheet, `=UPPER(notes)`. */
  formula?: string;
};

export type SetAction =
  | {
      op: 'set';
      field: 'account' | 'payee' | 'category';
      value: string | null;
      options?: SetOptions;
    }
  | {
      op: 'set';
      field: 'notes' | 'date' | 'payee_name';
      value: string;
      options?: SetOptions;
    }
  | { op: 'set'; field: 'amount'; value: number; options?: SetOptions }
  | { op: 'set'; field: 'cleared'; value: boolean; options?: SetOptions };

export type SplitAmountMethod =
  | 'fixed-amount'
  | 'fixed-percent'
  | 'remainder'
  | 'formula';

export type SplitAmountAction = {
  op: 'set-split-amount';
  /** Cents for a fixed amount, a percentage for a percent, unused for the rest. */
  value: number | null;
  options: {
    splitIndex: number;
    method: SplitAmountMethod;
    formula?: string;
  };
};

export type RuleAction =
  | SetAction
  | SplitAmountAction
  | { op: 'link-schedule'; value: string }
  | {
      op: 'prepend-notes' | 'append-notes';
      value: string;
      options?: SplitOptions;
    }
  | { op: 'delete-transaction' };

export type NewRule = {
  stage: RuleStage;
  conditionsOp: ConditionsOp;
  conditions: RuleCondition[];
  actions: RuleAction[];
};

export type Rule = NewRule & { id: string };

/** What the rules make of a transaction, and which of them ran, in order. */
export type RuleTest = { transaction: NewTransaction; ruleIds: string[] };

/** What a rule would do to one transaction. */
export type RulePreview = {
  transactionId: string;
  /** Only the fields that would change. */
  changes: TransactionUpdate;
  deletes: boolean;
};
