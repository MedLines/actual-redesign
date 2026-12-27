import type { Account, BalanceForecastMeta, RuleCondition } from '@/data';

type Conditions = readonly RuleCondition[];

const isOnBudget = ({ op }: RuleCondition) => op === 'onBudget';

/** Actual keeps "accounts on the budget" as a filter. Here it is a choice of accounts. */
export function withoutAccountChoice(conditions: Conditions = []) {
  return conditions.filter(condition => !isOnBudget(condition));
}

/** The accounts of a forecast, `undefined` for all of them. */
export function readForecastAccounts(
  { accounts, conditions = [] }: BalanceForecastMeta,
  all: readonly Account[],
): string[] | undefined {
  return conditions.some(isOnBudget)
    ? all.filter(({ offbudget }) => !offbudget).map(({ id }) => id)
    : accounts;
}
