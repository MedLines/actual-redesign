import type { Rule, RuleCondition } from '../types';

type ReplacedField = 'payee' | 'category';

type Replacement = {
  field: ReplacedField;
  /** The ids that go away. */
  ids: ReadonlySet<string>;
  /** What takes their place. Without it, conditions keep the old id. */
  targetId: string | null;
};

function replaceInCondition(
  condition: RuleCondition,
  { field, ids, targetId }: Replacement,
): RuleCondition {
  if (condition.field !== field || !targetId) return condition;
  switch (condition.op) {
    case 'is':
    case 'isNot':
      return condition.value && ids.has(condition.value)
        ? { ...condition, value: targetId }
        : condition;
    case 'oneOf':
    case 'notOneOf': {
      const value = condition.value.map(id => (ids.has(id) ? targetId : id));
      return { ...condition, value: [...new Set(value)] };
    }
    default:
      return condition;
  }
}

/**
 * Points rules to the payee or category that takes the place of others. Follows
 * migrateIds in Actual's packages/loot-core/src/server/rules/rule-utils.ts.
 */
export function replaceInRules(
  rules: readonly Rule[],
  replacement: Replacement,
): Rule[] {
  const { field, ids, targetId } = replacement;
  return rules.map(rule => ({
    ...rule,
    conditions: rule.conditions.map(condition =>
      replaceInCondition(condition, replacement),
    ),
    actions: rule.actions.map(action =>
      action.op === 'set' &&
      action.field === field &&
      action.value &&
      ids.has(action.value)
        ? { ...action, value: targetId }
        : action,
    ),
  }));
}
