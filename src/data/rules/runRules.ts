import type { ConditionContext } from '../conditions/context';
import { matchesConditions } from '../conditions/matchesConditions';
import type { Rule } from '../types';

import { applyActions, type RuleDraft } from './applyActions';
import { rankRules } from './rankRules';

type RuleRun = {
  draft: RuleDraft;
  /** The rules whose conditions it met, in the order they ran. */
  ruleIds: string[];
};

/** Takes a transaction through every rule, each seeing what the last one did. */
export function traceRules(
  draft: RuleDraft,
  rules: readonly Rule[],
  context: ConditionContext,
): RuleRun {
  const run: RuleRun = { draft, ruleIds: [] };
  for (const rule of rankRules(rules)) {
    if (!matchesConditions(run.draft, rule, context)) continue;
    run.draft = applyActions(run.draft, rule.actions);
    run.ruleIds.push(rule.id);
  }
  return run;
}

export function runRules(
  draft: RuleDraft,
  rules: readonly Rule[],
  context: ConditionContext,
): RuleDraft {
  return traceRules(draft, rules, context).draft;
}
