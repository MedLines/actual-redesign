import type { Rule } from '../../types';
import type { BudgetDocument } from '../document';

/** Every rule but those of completed schedules, which would link payments to something that is over. */
export function runningRules({ rules, schedules }: BudgetDocument): Rule[] {
  const over = new Set(
    schedules.flatMap(({ completed, rule }) => (completed ? [rule] : [])),
  );
  return rules.filter(({ id }) => !over.has(id));
}
