import type { Rule, RuleAction, RuleCondition } from '../../types';
import type { EngineAction, EngineCondition, EngineRule } from '../engineTypes';

/** The names some fields have where Actual stores them. */
const publicNames: Record<string, string> = {
  acct: 'account',
  description: 'payee',
  imported_description: 'imported_payee',
};

function withoutKind<Part extends EngineCondition | EngineAction>({
  type: _type,
  ...part
}: Part): Omit<Part, 'type'> {
  return part;
}

/** Actual has the same fields and ways to compare, so only the spelling differs. */
export function readConditions(
  conditions: readonly EngineCondition[] | null | undefined,
): RuleCondition[] {
  return (conditions ?? []).map(condition => {
    const { field, op, value, ...rest } = withoutKind(condition);
    const isAboutBudget = op === 'onBudget' || op === 'offBudget';
    return {
      ...rest,
      field: publicNames[field] ?? field,
      op,
      value: isAboutBudget ? null : value,
    } as RuleCondition;
  });
}

function readAction(action: EngineAction): RuleAction {
  const { field, ...rest } = withoutKind(action);
  return (field ? { ...rest, field } : rest) as RuleAction;
}

export function readRule({ conditions, actions, ...rule }: EngineRule): Rule {
  return {
    id: rule.id,
    stage: rule.stage,
    conditionsOp: rule.conditionsOp,
    conditions: readConditions(conditions),
    actions: actions.map(readAction),
  };
}
