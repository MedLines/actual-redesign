import { describe, expect, it } from 'vitest';

import type { ConditionContext } from '../conditions/context';
import type { NewRule, Rule, RuleAction } from '../types';

import { applyActions, type RuleDraft } from './applyActions';
import { rankRules, scoreRule } from './rankRules';
import { runRules } from './runRules';

const draft: RuleDraft = {
  account: 'checking',
  date: '2026-12-26',
  amount: -10_000,
  payee: null,
  payee_name: null,
  category: null,
  notes: null,
  cleared: false,
  reconciled: false,
  imported_payee: 'SHELL 1181',
  transfer_id: null,
  schedule: null,
  is_parent: false,
  is_child: false,
  subtransactions: [],
  isDeleted: false,
};

const context: ConditionContext = {
  purpose: 'rule',
  accounts: new Map(),
  accountGroups: new Map(),
  payees: new Map([['shell', { name: 'Shell', transfer_acct: null }]]),
  categories: new Map(),
  categoryGroups: new Map(),
  savedFilters: new Map(),
};

const rule = (id: string, fields: Partial<NewRule>): Rule => ({
  id,
  stage: null,
  conditionsOp: 'and',
  conditions: [],
  actions: [],
  ...fields,
});

const importedShell: Rule['conditions'] = [
  { field: 'imported_payee', op: 'contains', value: 'shell' },
];
const setCategory = (value: string): RuleAction => ({
  op: 'set',
  field: 'category',
  value,
});

describe('the order of rules', () => {
  it('runs by stage, then from loose to exact, whatever the list says', () => {
    const exact = rule('a', {
      conditions: [{ field: 'payee', op: 'is', value: 'shell' }],
    });
    const loose = rule('b', { conditions: importedShell });
    const last = rule('c', { stage: 'post', conditions: importedShell });
    const first = rule('d', { stage: 'pre', conditions: exact.conditions });
    expect(rankRules([last, exact, loose, first]).map(({ id }) => id)).toEqual([
      'd',
      'b',
      'a',
      'c',
    ]);
  });

  it('counts a rule double when every condition is exact', () => {
    const { conditions } = rule('a', {
      conditions: [
        { field: 'payee', op: 'is', value: 'shell' },
        { field: 'account', op: 'oneOf', value: ['checking'] },
      ],
    });
    expect(scoreRule({ conditions })).toBe(38);
    expect(
      scoreRule({
        conditions: [...conditions, { field: 'amount', op: 'gt', value: 0 }],
      }),
    ).toBe(20);
  });

  it('lets the exact rule win and later rules see earlier changes', () => {
    const rules = [
      rule('exact', {
        conditions: [{ field: 'payee', op: 'is', value: 'shell' }],
        actions: [setCategory('fuel')],
      }),
      rule('loose', {
        conditions: importedShell,
        actions: [setCategory('shopping')],
      }),
      rule('name', {
        stage: 'pre',
        conditions: importedShell,
        actions: [{ op: 'set', field: 'payee', value: 'shell' }],
      }),
    ];
    expect(runRules(draft, rules, context)).toMatchObject({
      payee: 'shell',
      category: 'fuel',
    });
  });

  it('lets a payee win over the name an earlier rule gave', () => {
    const rules = [
      rule('name', {
        stage: 'pre',
        conditions: importedShell,
        actions: [{ op: 'set', field: 'payee_name', value: 'Fuel stop' }],
      }),
      rule('payee', {
        conditions: importedShell,
        actions: [{ op: 'set', field: 'payee', value: 'shell' }],
      }),
    ];
    expect(runRules(draft, rules, context)).toMatchObject({
      payee: 'shell',
      payee_name: null,
    });
  });

  it('never runs a rule without conditions', () => {
    const always = rule('always', { actions: [setCategory('fuel')] });
    expect(runRules(draft, [always], context).category).toBeNull();
  });
});

describe('actions', () => {
  it('edits notes, links a schedule and leaves a transaction out', () => {
    const result = applyActions({ ...draft, notes: 'Fuel' }, [
      { op: 'prepend-notes', value: 'Car: ' },
      { op: 'append-notes', value: ' #car' },
      { op: 'link-schedule', value: 'monthly' },
      { op: 'delete-transaction' },
    ]);
    expect(result).toMatchObject({
      notes: 'Car: Fuel #car',
      schedule: 'monthly',
      isDeleted: true,
    });
  });

  const amounts = (actions: RuleAction[]) =>
    applyActions(draft, actions).subtransactions.map(({ amount }) => amount);
  const part = (
    splitIndex: number,
    method: 'fixed-amount' | 'fixed-percent' | 'remainder',
    value: number | null = null,
  ): RuleAction => ({
    op: 'set-split-amount',
    value,
    options: { splitIndex, method },
  });

  it('shares fixed amounts, then percentages, then the remainder', () => {
    expect(
      amounts([
        part(1, 'fixed-amount', -1000),
        part(2, 'fixed-percent', 50),
        part(3, 'remainder'),
        part(4, 'remainder'),
      ]),
    ).toEqual([-1000, -4500, -2250, -2250]);
  });

  it('loses no cent to rounding', () => {
    expect(
      amounts([
        part(1, 'remainder'),
        part(2, 'remainder'),
        part(3, 'remainder'),
      ]),
    ).toEqual([-3333, -3333, -3334]);
    const thirds = [33.3333, 33.3333, 33.3334].map((value, index) =>
      part(index + 1, 'fixed-percent', value),
    );
    expect(amounts(thirds).reduce((sum, amount) => sum + amount, 0)).toBe(
      -10_000,
    );
  });

  it('leaves alone what a template or a formula works out', () => {
    const changed = applyActions({ ...draft, notes: 'Kept' }, [
      {
        op: 'set',
        field: 'notes',
        value: '',
        options: { template: '{{payee_name}}' },
      },
      {
        op: 'set',
        field: 'amount',
        value: 0,
        options: { formula: '=amount*2' },
      },
    ]);
    expect(changed).toMatchObject({ notes: 'Kept', amount: draft.amount });
  });

  it('does not split a part again', () => {
    const child = applyActions({ ...draft, is_child: true }, [
      setCategory('fuel'),
      part(1, 'remainder'),
    ]);
    expect(child.subtransactions).toEqual([]);
    expect(child.category).toBe('fuel');
  });
});
