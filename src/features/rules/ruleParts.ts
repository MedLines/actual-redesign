import type { Rule, RuleAction } from '@/data';

/** 0 for the whole transaction, 1 for the first part of a split. */
export function splitIndexOf(action: RuleAction): number {
  return 'options' in action ? (action.options?.splitIndex ?? 0) : 0;
}

export function setsCategory({ actions }: Pick<Rule, 'actions'>): boolean {
  return actions.some(
    action => action.op === 'set' && action.field === 'category',
  );
}

/** The schedule a rule belongs to. It changes and goes with the schedule. */
export function scheduleOf({ actions }: Pick<Rule, 'actions'>): string | null {
  const link = actions.find(action => action.op === 'link-schedule');
  return link?.op === 'link-schedule' ? link.value : null;
}
