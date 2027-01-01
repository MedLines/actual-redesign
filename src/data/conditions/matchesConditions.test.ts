import { describe, expect, it } from 'vitest';

import type { RuleCondition } from '../types';

import type { ConditionContext, ConditionSubject } from './context';
import { matchesCondition, matchesConditions } from './matchesConditions';

const context: ConditionContext = {
  purpose: 'rule',
  accounts: new Map([
    [
      'checking',
      { name: 'Checking', offbudget: false, account_group_id: 'daily' },
    ],
  ]),
  accountGroups: new Map([['daily', 'Every day']]),
  payees: new Map([['lidl', { name: 'Lidl', transfer_acct: null }]]),
  categories: new Map([['food', { name: 'Groceries', group_id: 'living' }]]),
  categoryGroups: new Map([['living', 'Living']]),
  savedFilters: new Map(),
};

const subject: ConditionSubject = {
  account: 'checking',
  date: '2026-12-26',
  amount: -2050,
  payee: 'lidl',
  category: 'food',
  notes: 'Party #treat',
  cleared: true,
  reconciled: false,
  imported_payee: 'LIDL 0042',
  transfer_id: null,
  is_parent: false,
};

const matches = (condition: RuleCondition, changes = {}) =>
  matchesCondition({ ...subject, ...changes }, condition, context);

describe('amount conditions', () => {
  it('compares the signed amount', () => {
    expect(matches({ field: 'amount', op: 'lt', value: 1500 })).toBe(true);
    expect(matches({ field: 'amount', op: 'gt', value: 1500 })).toBe(false);
    expect(matches({ field: 'amount', op: 'is', value: 2050 })).toBe(false);
  });

  it('compares a positive number for money out and money in', () => {
    const outflow = { options: { outflow: true } };
    expect(
      matches({ field: 'amount', op: 'gt', value: 1500, ...outflow }),
    ).toBe(true);
    expect(
      matches(
        { field: 'amount', op: 'gt', value: 1500, ...outflow },
        { amount: 2050 },
      ),
    ).toBe(false);
    expect(
      matches({
        field: 'amount',
        op: 'gt',
        value: 1500,
        options: { inflow: true },
      }),
    ).toBe(false);
  });

  it('allows 7.5% around an approximate amount', () => {
    expect(matches({ field: 'amount', op: 'isapprox', value: -2200 })).toBe(
      true,
    );
    expect(matches({ field: 'amount', op: 'isapprox', value: -2300 })).toBe(
      false,
    );
  });

  it('takes the ends of a range in any order', () => {
    expect(
      matches({
        field: 'amount',
        op: 'isbetween',
        value: { num1: -1000, num2: -3000 },
      }),
    ).toBe(true);
  });
});

describe('date conditions', () => {
  it('takes a day, a month, a year or a recurrence', () => {
    const is = (value: string) => matches({ field: 'date', op: 'is', value });
    expect(is('2026-12-26')).toBe(true);
    expect(is('2026-12')).toBe(true);
    expect(is('2026')).toBe(true);
    expect(is('2026-11')).toBe(false);
    expect(
      matches({
        field: 'date',
        op: 'isapprox',
        value: { frequency: 'monthly', start: '2026-01-28' },
      }),
    ).toBe(true);
  });
});

describe('name conditions', () => {
  it('compares ids exactly and searches in names', () => {
    expect(matches({ field: 'payee', op: 'is', value: 'lidl' })).toBe(true);
    expect(matches({ field: 'payee', op: 'contains', value: 'LID' })).toBe(
      true,
    );
    expect(
      matches({ field: 'category_group', op: 'is', value: 'living' }),
    ).toBe(true);
    expect(
      matches({ field: 'account_group', op: 'contains', value: 'every' }),
    ).toBe(true);
    expect(
      matches({ field: 'imported_payee', op: 'is', value: 'lidl 0042' }),
    ).toBe(true);
    expect(
      matches({ field: 'imported_payee', op: 'matches', value: '^lidl \\d+' }),
    ).toBe(true);
  });

  it('treats a missing payee as a rule or as a filter does', () => {
    const condition: RuleCondition = {
      field: 'payee',
      op: 'doesNotContain',
      value: 'lidl',
    };
    const without = { ...subject, payee: null };
    expect(matchesCondition(without, condition, context)).toBe(false);
    expect(
      matchesCondition(without, condition, { ...context, purpose: 'filter' }),
    ).toBe(true);
  });
});

describe('none of the tags', () => {
  const none = (value: string): RuleCondition => ({
    field: 'notes',
    op: 'hasNoneOfTags',
    value,
  });
  const filter: ConditionContext = { ...context, purpose: 'filter' };

  it('matches what has not one of them, also without a note', () => {
    expect(matches(none('#work #home'))).toBe(true);
    expect(matches(none('#work #treat'))).toBe(false);
    expect(matches(none('#work'), { notes: null })).toBe(true);
  });

  it('matches nothing until there is a tag', () => {
    expect(matches(none(''))).toBe(false);
  });

  it('counts capitals in a filter and not in a rule', () => {
    expect(matches(none('#TREAT'))).toBe(false);
    expect(matchesCondition(subject, none('#TREAT'), filter)).toBe(true);
  });

  it('leaves a split to its parts, which have the tags of the whole too', () => {
    const whole = { ...subject, notes: null, is_parent: true };
    expect(matchesCondition(whole, none('#work'), filter)).toBe(false);
    const part = { ...subject, notes: null, parentNotes: 'Trip #work' };
    expect(matchesCondition(part, none('#work'), filter)).toBe(false);
    expect(matchesCondition(part, none('#home'), filter)).toBe(true);
  });
});

describe('matchesConditions', () => {
  const tagged: RuleCondition = {
    field: 'notes',
    op: 'hasTags',
    value: '#treat',
  };
  const large: RuleCondition = { field: 'amount', op: 'lt', value: -10_000 };

  it('needs all or any of the conditions', () => {
    const conditions = [tagged, large];
    expect(
      matchesConditions(subject, { conditions, conditionsOp: 'and' }, context),
    ).toBe(false);
    expect(
      matchesConditions(subject, { conditions, conditionsOp: 'or' }, context),
    ).toBe(true);
  });

  it('matches everything without conditions in a filter, nothing in a rule', () => {
    const none = { conditions: [], conditionsOp: 'and' as const };
    expect(matchesConditions(subject, none, context)).toBe(false);
    expect(
      matchesConditions(subject, none, { ...context, purpose: 'filter' }),
    ).toBe(true);
  });

  it('uses the conditions of a saved filter', () => {
    const savedFilters = new Map([
      ['treats', { conditions: [tagged], conditionsOp: 'and' as const }],
    ]);
    expect(
      matchesCondition(
        subject,
        { field: 'saved', op: 'is', value: 'treats' },
        { ...context, savedFilters },
      ),
    ).toBe(true);
  });
});
