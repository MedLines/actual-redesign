import type { NewRule, Rule, RuleConditionOp, RuleStage } from '../types';

// From OP_SCORES in Actual's packages/loot-core/src/server/rules/rule-utils.ts
const scores: Record<RuleConditionOp, number> = {
  is: 10,
  isNot: 10,
  oneOf: 9,
  notOneOf: 9,
  isapprox: 5,
  isbetween: 5,
  gt: 1,
  gte: 1,
  lt: 1,
  lte: 1,
  contains: 0,
  doesNotContain: 0,
  matches: 0,
  hasTags: 0,
  hasAnyTag: 0,
  hasNoneOfTags: 0,
  onBudget: 0,
  offBudget: 0,
};

const exactOps = new Set<RuleConditionOp>([
  'is',
  'isNot',
  'isapprox',
  'oneOf',
  'notOneOf',
]);

const stages: RuleStage[] = ['pre', null, 'post'];

/** How exact a rule is. The exact ones run last, so they win. */
export function scoreRule({ conditions }: Pick<NewRule, 'conditions'>): number {
  const score = conditions.reduce((total, { op }) => total + scores[op], 0);
  const isExact = conditions.every(({ op }) => exactOps.has(op));
  return isExact ? score * 2 : score;
}

/** Puts rules in the order they run: by stage, then from loose to exact. */
export function rankRules(rules: readonly Rule[]): Rule[] {
  return rules
    .map(rule => ({
      rule,
      stage: stages.indexOf(rule.stage),
      score: scoreRule(rule),
    }))
    .sort(
      (a, b) =>
        a.stage - b.stage ||
        a.score - b.score ||
        (a.rule.id < b.rule.id ? -1 : 1),
    )
    .map(({ rule }) => rule);
}
