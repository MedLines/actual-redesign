import { describe, expect, it } from 'vitest';

import {
  draftFromRule,
  newRuleDraft,
  ruleFromDraft,
  unfinishedIn,
} from './ruleDraft';

import type { NewRule } from '@/data';

const splitRule: NewRule = {
  stage: 'post',
  conditionsOp: 'or',
  conditions: [{ field: 'payee', op: 'is', value: 'lidl' }],
  actions: [
    { op: 'append-notes', value: '#shared' },
    {
      op: 'set-split-amount',
      value: 40,
      options: { splitIndex: 1, method: 'fixed-percent' },
    },
    {
      op: 'set',
      field: 'category',
      value: 'groceries',
      options: { splitIndex: 1 },
    },
    {
      op: 'set-split-amount',
      value: null,
      options: { splitIndex: 2, method: 'remainder' },
    },
    { op: 'set', field: 'notes', value: 'rest', options: { splitIndex: 2 } },
  ],
};

describe('ruleDraft', () => {
  it('gives back the same rule when nothing was changed', () => {
    expect(ruleFromDraft(draftFromRule(splitRule))).toEqual(splitRule);
  });

  it('cannot be saved while a value is missing', () => {
    const draft = newRuleDraft();
    expect(ruleFromDraft(draft)).toBeNull();
    expect(unfinishedIn(draft).size).toBe(2);
  });

  it('forgets the parts when the transaction is no longer split', () => {
    const draft = draftFromRule(splitRule);
    const whole = {
      ...draft,
      actions: draft.actions.filter(({ kind }) => kind !== 'split'),
    };
    expect(ruleFromDraft(whole)?.actions).toEqual([
      { op: 'append-notes', value: '#shared' },
    ]);
  });

  it('keeps what the dialog cannot change', () => {
    const rule: NewRule = {
      ...splitRule,
      actions: [
        {
          op: 'set',
          field: 'notes',
          value: '',
          options: { template: '{{payee_name}} {{date}}' },
        },
        {
          op: 'set-split-amount',
          value: null,
          options: {
            splitIndex: 1,
            method: 'formula',
            formula: '=parent_amount/3',
          },
        },
        {
          op: 'set',
          field: 'category',
          value: 'groceries',
          options: { splitIndex: 1, ...{ addedLater: true } },
        },
        {
          op: 'set-split-amount',
          value: null,
          options: { splitIndex: 2, method: 'remainder' },
        },
        {
          op: 'set',
          field: 'notes',
          value: '',
          options: { splitIndex: 2, formula: '=UPPER(notes)' },
        },
      ],
    };
    const draft = draftFromRule(rule);
    expect(unfinishedIn(draft).size).toBe(0);
    expect(ruleFromDraft(draft)).toEqual(rule);

    const withoutFirstPart = { ...draft, parts: draft.parts.slice(1) };
    expect(ruleFromDraft(withoutFirstPart)?.actions.at(-1)).toMatchObject({
      options: { splitIndex: 1, formula: '=UPPER(notes)' },
    });
  });
});
