import type { FilterConditions, RuleCondition } from '@/data';
import { transactionsPath } from '@/features/shared';
import { isMonth, monthEnd, monthStart } from '@/lib/months';

type PartOfReport = {
  /** The filters of the report. */
  filters: Partial<FilterConditions>;
  /** Which accounts it counts. */
  scope?: 'all' | 'on-budget' | 'off-budget';
  /** What this part is about, on top of the filters. */
  conditions?: RuleCondition[];
  /** Days or months, both included. */
  start?: string;
  end?: string;
};

/**
 * The address of the transactions that make up a part of a report. A list has
 * either all of its conditions or any of them, so there is none for a part of
 * a report that matches any.
 */
export function transactionsBehind({
  filters,
  scope = 'on-budget',
  conditions = [],
  start,
  end = start,
}: PartOfReport): string | undefined {
  const own = filters.conditions ?? [];
  const matchesAny = filters.conditionsOp === 'or' && own.length > 1;
  if (matchesAny && conditions.length > 0) return undefined;
  return transactionsPath({
    scope,
    conditions: [...own, ...conditions],
    conditionsOp: matchesAny ? 'or' : 'and',
    start: start && isMonth(start) ? monthStart(start) : start,
    end: end && isMonth(end) ? monthEnd(end) : end,
  });
}

export const moneyIn: RuleCondition = { field: 'amount', op: 'gt', value: 0 };
export const moneyOut: RuleCondition = { field: 'amount', op: 'lt', value: 0 };

export function isTransfer(value: boolean): RuleCondition {
  return { field: 'transfer', op: 'is', value };
}
