import type { ConditionsOp, RuleCondition } from './rule';

export type FilterConditions = {
  conditions: RuleCondition[];
  conditionsOp: ConditionsOp;
};

/** A saved filter. */
export type TransactionFilter = FilterConditions & {
  id: string;
  name: string;
};

export type NewTransactionFilter = Omit<TransactionFilter, 'id'>;
