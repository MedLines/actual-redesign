import { BudgetSourceError } from '../../BudgetSourceError';
import { nextDateFrom } from '../../schedules/recurrence';
import type { NewSchedule, Rule, RuleAction } from '../../types';
import { createId, requireFreeName } from '../collections';
import type { BudgetDocument, StoredSchedule } from '../document';

import { conditionsForSchedule, withDetails } from './scheduleRule';

export function scheduleName(
  document: BudgetDocument,
  name: string | null | undefined,
  id?: string,
): string | null {
  if (!name?.trim()) return null;
  const others = document.schedules.filter(schedule => schedule.id !== id);
  return requireFreeName(name, others, 'schedule');
}

/** `actions` is what its rule does besides linking the transaction. */
export function createSchedule(
  document: BudgetDocument,
  id: string,
  schedule: NewSchedule,
  today: string,
  actions: readonly RuleAction[] = [],
): BudgetDocument {
  const nextDate = nextDateFrom(schedule.date, today);
  if (!nextDate) {
    throw new BudgetSourceError('invalid-value', 'The schedule has no dates');
  }
  const rule: Rule = {
    id: createId(),
    stage: null,
    conditionsOp: 'and',
    conditions: conditionsForSchedule({
      payee: schedule.payee ?? null,
      account: schedule.account ?? null,
      amount: schedule.amount ?? 0,
      amountOp: schedule.amountOp ?? 'isapprox',
      date: schedule.date,
      dateOp: schedule.dateOp ?? 'isapprox',
    }),
    actions: withDetails([{ op: 'link-schedule', value: id }, ...actions], {
      category: schedule.category ?? null,
      notes: schedule.notes ?? null,
    }),
  };
  const stored: StoredSchedule = {
    id,
    name: scheduleName(document, schedule.name),
    rule: rule.id,
    next_date: nextDate,
    completed: false,
    posts_transaction: schedule.posts_transaction ?? false,
    custom_upcoming_length: schedule.custom_upcoming_length ?? null,
  };
  return {
    ...document,
    rules: [...document.rules, rule],
    schedules: [...document.schedules, stored],
  };
}
