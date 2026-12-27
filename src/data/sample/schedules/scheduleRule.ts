import type {
  Rule,
  RuleAction,
  RuleCondition,
  Schedule,
  ScheduleUpdate,
} from '../../types';
import type { BudgetDocument, StoredSchedule } from '../document';

type ScheduleFacts = Pick<
  Schedule,
  'payee' | 'account' | 'amount' | 'amountOp' | 'date' | 'dateOp'
>;

function idIn(
  conditions: readonly RuleCondition[],
  field: 'payee' | 'account',
): string | null {
  for (const condition of conditions) {
    if (condition.field === field && condition.op === 'is') {
      return condition.value;
    }
  }
  return null;
}

function amountIn(
  conditions: readonly RuleCondition[],
): Pick<ScheduleFacts, 'amount' | 'amountOp'> {
  for (const condition of conditions) {
    if (condition.field !== 'amount') continue;
    switch (condition.op) {
      case 'is':
      case 'isapprox':
      case 'isbetween':
        return { amount: condition.value, amountOp: condition.op };
    }
  }
  return { amount: 0, amountOp: 'isapprox' };
}

function dateIn(
  conditions: readonly RuleCondition[],
  fallback: string,
): Pick<ScheduleFacts, 'date' | 'dateOp'> {
  for (const condition of conditions) {
    if (condition.field !== 'date') continue;
    if (condition.op === 'is' || condition.op === 'isapprox') {
      return { date: condition.value, dateOp: condition.op };
    }
  }
  return { date: fallback, dateOp: 'isapprox' };
}

function isScheduleCondition({ field, op }: RuleCondition): boolean {
  switch (field) {
    case 'payee':
    case 'account':
      return op === 'is';
    case 'amount':
      return op === 'is' || op === 'isapprox' || op === 'isbetween';
    case 'date':
      return op === 'is' || op === 'isapprox';
    default:
      return false;
  }
}

function amountCondition({
  amount,
  amountOp,
}: Pick<ScheduleFacts, 'amount' | 'amountOp'>): RuleCondition {
  if (typeof amount !== 'number') {
    return { field: 'amount', op: 'isbetween', value: amount };
  }
  const op = amountOp === 'isbetween' ? 'isapprox' : amountOp;
  return { field: 'amount', op, value: amount };
}

/** The conditions a transaction has to meet to pay the schedule. */
export function conditionsForSchedule(facts: ScheduleFacts): RuleCondition[] {
  const conditions: RuleCondition[] = [];
  if (facts.payee) {
    conditions.push({ field: 'payee', op: 'is', value: facts.payee });
  }
  if (facts.account) {
    conditions.push({ field: 'account', op: 'is', value: facts.account });
  }
  conditions.push(
    { field: 'date', op: facts.dateOp, value: facts.date },
    amountCondition(facts),
  );
  return conditions;
}

type ScheduleDetails = Pick<Schedule, 'category' | 'notes'>;

/** An action with an index is for a part of a split, which has its own. */
function setsDetail(action: RuleAction, field: keyof ScheduleDetails): boolean {
  return (
    action.op === 'set' && action.field === field && !action.options?.splitIndex
  );
}

function detailIn(
  actions: readonly RuleAction[],
  field: keyof ScheduleDetails,
): string | null {
  const action = actions.find(candidate => setsDetail(candidate, field));
  return action && 'value' in action && typeof action.value === 'string'
    ? action.value
    : null;
}

/** The rule's actions with the category and the notes of the schedule. */
export function withDetails(
  actions: readonly RuleAction[],
  { category, notes }: ScheduleDetails,
): RuleAction[] {
  const others = actions.filter(
    action => !setsDetail(action, 'category') && !setsDetail(action, 'notes'),
  );
  if (category) others.push({ op: 'set', field: 'category', value: category });
  if (notes) others.push({ op: 'set', field: 'notes', value: notes });
  return others;
}

/** Writes a schedule's changes into its rule and keeps what else is in it. */
export function updateScheduleRule(
  rule: Rule,
  schedule: Schedule,
  fields: ScheduleUpdate,
): Rule {
  const others = rule.conditions.filter(
    condition => !isScheduleCondition(condition),
  );
  const next = { ...schedule, ...fields };
  const amount =
    typeof next.amount === 'number'
      ? next.amount
      : Math.round((next.amount.num1 + next.amount.num2) / 2);
  return {
    ...rule,
    conditions: [...conditionsForSchedule(next), ...others],
    // An amount that the rule sets would undo the new amount when it posts.
    actions: withDetails(rule.actions, next).map(action =>
      action.op === 'set' && action.field === 'amount'
        ? { ...action, value: amount }
        : action,
    ),
  };
}

export function readSchedule(
  document: BudgetDocument,
  stored: StoredSchedule,
): Schedule {
  const rule = document.rules.find(({ id }) => id === stored.rule);
  const conditions = rule?.conditions ?? [];
  return {
    ...stored,
    payee: idIn(conditions, 'payee'),
    account: idIn(conditions, 'account'),
    ...amountIn(conditions),
    ...dateIn(conditions, stored.next_date),
    category: detailIn(rule?.actions ?? [], 'category'),
    notes: detailIn(rule?.actions ?? [], 'notes'),
  };
}

export function readSchedules(document: BudgetDocument): Schedule[] {
  return document.schedules.map(stored => readSchedule(document, stored));
}
