import { hasTag, tagsInFilter } from '../tags/tagText';
import type { FilterConditions, NamedField, RuleCondition } from '../types';

import type { ConditionContext, ConditionSubject } from './context';
import { type ConditionOn, matchesAmount, matchesDate } from './matchesValue';

type NamedValue = { id: string | null; name: string | null };

function readNamedField(
  subject: ConditionSubject,
  field: NamedField,
  context: ConditionContext,
): NamedValue {
  const account = context.accounts.get(subject.account);
  const category = context.categories.get(subject.category ?? '');
  const named = (id: string | null, name: string | undefined) => ({
    id,
    name: name ?? null,
  });
  switch (field) {
    case 'account':
      return named(subject.account, account?.name);
    case 'account_group': {
      const id = account?.account_group_id ?? null;
      return named(id, context.accountGroups.get(id ?? ''));
    }
    case 'category':
      return named(subject.category, category?.name);
    case 'category_group': {
      const id = category?.group_id ?? null;
      return named(id, context.categoryGroups.get(id ?? ''));
    }
    case 'payee':
      return named(
        subject.payee,
        context.payees.get(subject.payee ?? '')?.name,
      );
    case 'imported_payee': {
      const text = (subject.imported_payee ?? '').toLowerCase();
      return { id: text, name: text };
    }
  }
}

function matchesPattern(text: string, pattern: string): boolean {
  try {
    return new RegExp(pattern.toLowerCase()).test(text);
  } catch {
    return false;
  }
}

function matchesText(
  value: string | null,
  op: 'contains' | 'doesNotContain' | 'matches',
  searched: string,
  context: ConditionContext,
): boolean {
  if (value === null) {
    return op === 'doesNotContain' && context.purpose === 'filter';
  }
  const text = value.toLowerCase();
  if (op === 'matches') return matchesPattern(text, searched);
  return text.includes(searched.toLowerCase()) === (op === 'contains');
}

function matchesNamedField(
  subject: ConditionSubject,
  condition: ConditionOn<NamedField>,
  context: ConditionContext,
): boolean {
  const { id, name } = readNamedField(subject, condition.field, context);
  // The imported payee is text, and an empty text is the same as none.
  const isText = condition.field === 'imported_payee';
  const compared = (value: string | null) =>
    isText ? (value ?? '').toLowerCase() : value;

  switch (condition.op) {
    case 'is':
      return id === compared(condition.value);
    case 'isNot':
      return id !== compared(condition.value);
    case 'oneOf':
      return id !== null && condition.value.map(compared).includes(id);
    case 'notOneOf':
      if (condition.value.length === 0) return false;
      if (id === null) return context.purpose === 'filter';
      return !condition.value.map(compared).includes(id);
    case 'contains':
    case 'doesNotContain':
    case 'matches':
      return matchesText(name, condition.op, condition.value, context);
    case 'onBudget':
    case 'offBudget': {
      const isOffBudget = context.accounts.get(subject.account)?.offbudget;
      return isOffBudget === (condition.op === 'offBudget');
    }
  }
}

/** A part of a split is found by what the whole says too, as in Actual 27.1. */
function matchesNotes(
  subject: ConditionSubject,
  condition: ConditionOn<'notes'>,
  context: ConditionContext,
): boolean {
  const notes = subject.notes ?? '';
  const whole = subject.parentNotes ?? '';
  switch (condition.op) {
    case 'is': {
      const value = (condition.value ?? '').toLowerCase();
      const isSame = notes.toLowerCase() === value;
      return isSame || (value !== '' && whole.toLowerCase() === value);
    }
    case 'isNot':
      return notes.toLowerCase() !== (condition.value ?? '').toLowerCase();
    case 'hasTags':
    case 'hasAnyTag':
    case 'hasNoneOfTags': {
      // Capitals count in a filter and not in a rule, as in Actual.
      const read = (text: string) =>
        context.purpose === 'rule' ? text.toLowerCase() : text;
      const tags = tagsInFilter(read(condition.value));
      const isPresent = (tag: string) =>
        hasTag(read(notes), tag) || hasTag(read(whole), tag);
      if (tags.length === 0) return false;
      if (condition.op === 'hasTags') return tags.every(isPresent);
      if (condition.op === 'hasAnyTag') return tags.some(isPresent);
      // The parts of a split answer for it.
      const isSplit = context.purpose === 'filter' && subject.is_parent;
      return !isSplit && !tags.some(isPresent);
    }
    case 'contains':
    case 'matches': {
      const { op, value } = condition;
      const isFoundIn = (text: string) => matchesText(text, op, value, context);
      return isFoundIn(notes) || (whole !== '' && isFoundIn(whole));
    }
    case 'doesNotContain':
      return matchesText(notes, condition.op, condition.value, context);
  }
}

/** "Category is nothing" asks for what still needs one, so not for transfers. */
function needsNoCategory(
  subject: ConditionSubject,
  condition: RuleCondition,
): boolean {
  return (
    condition.field === 'category' &&
    condition.op === 'is' &&
    condition.value === null &&
    (subject.is_parent || subject.transfer_id !== null)
  );
}

export function matchesCondition(
  subject: ConditionSubject,
  condition: RuleCondition,
  context: ConditionContext,
): boolean {
  switch (condition.field) {
    case 'date':
      return matchesDate(subject.date, condition);
    case 'amount':
      return matchesAmount(subject.amount, condition);
    case 'notes':
      return matchesNotes(subject, condition, context);
    case 'cleared':
    case 'reconciled':
      return subject[condition.field] === condition.value;
    case 'transfer':
      return (subject.transfer_id !== null) === condition.value;
    case 'saved': {
      const { value: id } = condition;
      const saved = context.savedFilters.get(id);
      if (!saved) return false;
      const savedFilters = new Map(context.savedFilters);
      // A filter that asks for itself would never end.
      savedFilters.delete(id);
      return matchesConditions(subject, saved, { ...context, savedFilters });
    }
    default:
      if (context.purpose === 'filter' && needsNoCategory(subject, condition)) {
        return false;
      }
      return matchesNamedField(subject, condition, context);
  }
}

/** Without conditions a filter matches everything, and a rule nothing. */
export function matchesConditions(
  subject: ConditionSubject,
  { conditions, conditionsOp }: FilterConditions,
  context: ConditionContext,
): boolean {
  if (conditions.length === 0) return context.purpose === 'filter';
  const matches = (condition: RuleCondition) =>
    matchesCondition(subject, condition, context);
  return conditionsOp === 'or'
    ? conditions.some(matches)
    : conditions.every(matches);
}
