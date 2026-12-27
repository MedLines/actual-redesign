import { splitIndexOf } from '../ruleParts';

import type {
  ConditionsOp,
  NewRule,
  RuleAction,
  RuleStage,
  SplitAmountAction,
  SplitAmountMethod,
} from '@/data';
import {
  type ConditionDraft,
  isConditionComplete,
  newCondition,
} from '@/features/transactions';
import { groupBy } from '@/lib/collections';

export type ActionKind =
  | 'category'
  | 'payee'
  | 'payee_name'
  | 'notes'
  | 'prepend-notes'
  | 'append-notes'
  | 'account'
  | 'date'
  | 'amount'
  | 'cleared'
  | 'link-schedule'
  | 'delete-transaction'
  | 'split';

/** An action while it is being made. */
export type ActionDraft = {
  id: string;
  kind: ActionKind;
  /** Missing until something is chosen. */
  value?: string | number | boolean | null;
  /**
   * The action itself when it has a template, a formula or an option we do not
   * know. It cannot be changed, and goes back into the rule as it was.
   */
  kept?: RuleAction;
};

/** One part of a split. */
export type PartDraft = {
  id: string;
  method: SplitAmountMethod;
  /** Cents or a percentage, by the method. */
  value: number | null;
  /** The formula, and options we do not know. */
  otherOptions?: Omit<SplitAmountAction['options'], 'splitIndex' | 'method'>;
  actions: ActionDraft[];
};

export type RuleDraft = {
  stage: RuleStage;
  conditionsOp: ConditionsOp;
  conditions: { id: string; condition: ConditionDraft }[];
  actions: ActionDraft[];
  /** What the action with the kind `split` makes of the transaction. */
  parts: PartDraft[];
};

const newId = () => crypto.randomUUID();

export function newAction(kind: ActionKind): ActionDraft {
  return {
    id: newId(),
    kind,
    ...(kind === 'cleared' && { value: true }),
  };
}

export function newPart(method: SplitAmountMethod): PartDraft {
  return { id: newId(), method, value: null, actions: [newAction('category')] };
}

export function newConditionDraft(condition = newCondition('payee')) {
  return { id: newId(), condition };
}

export function newRuleDraft(changes: Partial<RuleDraft> = {}): RuleDraft {
  return {
    stage: null,
    conditionsOp: 'and',
    conditions: [newConditionDraft()],
    actions: [newAction('category')],
    parts: [],
    ...changes,
  };
}

function hasOtherOptions(action: RuleAction): boolean {
  const options = 'options' in action ? (action.options ?? {}) : {};
  return Object.keys(options).some(option => option !== 'splitIndex');
}

function toActionDraft(action: RuleAction): ActionDraft {
  if (action.op === 'delete-transaction') {
    return { id: newId(), kind: action.op };
  }
  if (action.op === 'set-split-amount') return { id: newId(), kind: 'split' };
  return {
    id: newId(),
    kind: action.op === 'set' ? action.field : action.op,
    value: action.value,
    ...(hasOtherOptions(action) && { kept: action }),
  };
}

function toPart(actions: readonly RuleAction[]): PartDraft {
  const amount = actions.find(action => action.op === 'set-split-amount');
  const {
    splitIndex: _splitIndex,
    method = 'remainder',
    ...otherOptions
  } = amount?.options ?? {};
  return {
    id: newId(),
    method,
    value: amount?.value ?? null,
    otherOptions,
    actions: actions
      .filter(({ op }) => op !== 'set-split-amount')
      .map(toActionDraft),
  };
}

export function draftFromRule(rule: NewRule): RuleDraft {
  const bySplit = groupBy(rule.actions, splitIndexOf);
  const whole = bySplit.get(0) ?? [];
  const parts = [...bySplit]
    .filter(([index]) => index > 0)
    .sort(([a], [b]) => a - b)
    .map(([, actions]) => toPart(actions));
  return {
    stage: rule.stage,
    conditionsOp: rule.conditionsOp,
    conditions: rule.conditions.map(condition => newConditionDraft(condition)),
    actions: [
      ...whole.map(toActionDraft),
      ...(parts.length > 0 ? [newAction('split')] : []),
    ],
    parts,
  };
}

/** The same action for a part that may have another number by now. */
function inPart(action: RuleAction, splitIndex: number): RuleAction {
  if (splitIndex === 0) return action;
  switch (action.op) {
    case 'set':
      return { ...action, options: { ...action.options, splitIndex } };
    case 'prepend-notes':
    case 'append-notes':
      return { ...action, options: { ...action.options, splitIndex } };
    default:
      return action;
  }
}

function toAction(
  { kind, value, kept }: ActionDraft,
  splitIndex: number,
): RuleAction | null {
  const options = splitIndex > 0 ? { options: { splitIndex } } : {};
  if (kept) return inPart(kept, splitIndex);
  switch (kind) {
    case 'delete-transaction':
      return { op: kind };
    case 'split':
      return null;
    case 'category':
    case 'payee':
    case 'account':
      return typeof value === 'string'
        ? { op: 'set', field: kind, value, ...options }
        : null;
    case 'notes':
    case 'payee_name':
    case 'date':
      return typeof value === 'string' && value !== ''
        ? { op: 'set', field: kind, value, ...options }
        : null;
    case 'amount':
      return typeof value === 'number'
        ? { op: 'set', field: kind, value, ...options }
        : null;
    case 'cleared':
      return typeof value === 'boolean'
        ? { op: 'set', field: kind, value, ...options }
        : null;
    case 'link-schedule':
      return typeof value === 'string' ? { op: kind, value } : null;
    case 'prepend-notes':
    case 'append-notes':
      return typeof value === 'string' && value !== ''
        ? { op: kind, value, ...options }
        : null;
  }
}

function isActionComplete(action: ActionDraft): boolean {
  return action.kind === 'split' || toAction(action, 0) !== null;
}

function isPartComplete({ method, value }: PartDraft): boolean {
  return method === 'remainder' || method === 'formula' || Boolean(value);
}

/** The ids of what is still missing something. */
export function unfinishedIn(draft: RuleDraft): Set<string> {
  const isSplit = draft.actions.some(({ kind }) => kind === 'split');
  const parts = isSplit ? draft.parts : [];
  return new Set(
    [
      ...draft.conditions.filter(
        ({ condition }) => !isConditionComplete(condition),
      ),
      ...draft.actions.filter(action => !isActionComplete(action)),
      ...parts.filter(part => !isPartComplete(part)),
      ...parts.flatMap(({ actions }) =>
        actions.filter(action => !isActionComplete(action)),
      ),
    ].map(({ id }) => id),
  );
}

/** The rule as it can be saved, or `null` while something is missing. */
export function ruleFromDraft(draft: RuleDraft): NewRule | null {
  if (unfinishedIn(draft).size > 0) return null;
  const actionsOf = (actions: readonly ActionDraft[], splitIndex: number) =>
    actions.flatMap(action => toAction(action, splitIndex) ?? []);
  const isSplit = draft.actions.some(({ kind }) => kind === 'split');
  const partActions = (isSplit ? draft.parts : []).flatMap(
    ({ method, value, otherOptions, actions }, index): RuleAction[] => [
      {
        op: 'set-split-amount',
        value: method === 'remainder' ? null : value,
        options: { ...otherOptions, splitIndex: index + 1, method },
      },
      ...actionsOf(actions, index + 1),
    ],
  );
  return {
    stage: draft.stage,
    conditionsOp: draft.conditionsOp,
    conditions: draft.conditions
      .map(({ condition }) => condition)
      .filter(isConditionComplete),
    actions: [...actionsOf(draft.actions, 0), ...partActions],
  };
}
