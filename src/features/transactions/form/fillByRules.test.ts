import { describe, expect, it } from 'vitest';

import { fillByRules } from './fillByRules';
import { newDraft, newPart, type TransactionDraft } from './transactionDraft';

const draftWith = (fields: Partial<TransactionDraft> = {}) =>
  newDraft({ accountId: 'checking', date: '2026-12-26', ...fields });

const result = { date: '2026-12-26', amount: 0 };

const fill = (
  draft: TransactionDraft,
  byRules: Partial<Parameters<typeof fillByRules>[1]>,
  typed: string[] = [],
) => fillByRules(draft, { ...result, ...byRules }, new Set(typed));

describe('what the rules fill in while a transaction is typed', () => {
  it('goes into empty fields', () => {
    expect(
      fill(draftWith(), {
        amount: 1250,
        payee: 'lidl',
        category: 'groceries',
        notes: 'Weekly',
        cleared: true,
        schedule: 'rent',
      }),
    ).toMatchObject({
      direction: 'deposit',
      amount: 1250,
      payeeId: 'lidl',
      categoryId: 'groceries',
      notes: 'Weekly',
      cleared: true,
      scheduleId: 'rent',
    });
  });

  it('leaves what is filled in, and what the person emptied', () => {
    const draft = draftWith({ categoryId: 'gifts', amount: 500 });
    const filled = fill(
      draft,
      { category: 'groceries', amount: 1250, notes: 'Weekly' },
      ['notes'],
    );
    expect(filled).toEqual(draft);
  });

  it('adds to a note once, and never replaces it', () => {
    const draft = draftWith({ notes: 'Bread' });
    const added = fill(draft, { notes: 'Bread #food' }, ['notes']);
    expect(added.notes).toBe('Bread #food');
    expect(fill(added, { notes: 'Bread #food #food' }).notes).toBe(
      'Bread #food',
    );
    expect(fill(draft, { notes: 'Weekly' }).notes).toBe('Bread');
  });

  it('splits, and shares a new amount over the parts nobody typed in', () => {
    const draft = draftWith({ amount: 1000, payeeId: 'lidl' });
    const parts = (first: number, second: number) => [
      { amount: first, payee: 'lidl', category: 'groceries', notes: null },
      { amount: second, payee: 'dm', category: 'gifts', notes: null },
    ];
    const split = fill(draft, {
      amount: -1000,
      payee: 'lidl',
      subtransactions: parts(-600, -400),
    });
    expect(split.parts).toMatchObject([
      { amount: 600, payeeId: null, categoryId: 'groceries' },
      { amount: 400, payeeId: 'dm', categoryId: 'gifts' },
    ]);
    const [first, second] = split.parts;
    const byHand = {
      ...split,
      amount: 2000,
      parts: split.parts.map(part =>
        part === first ? { ...part, amount: 700 } : part,
      ),
    };
    const shared = fill(
      byHand,
      {
        amount: -2000,
        payee: 'lidl',
        subtransactions: parts(-1200, -800),
      },
      [`${first?.key}.amount`],
    );
    expect(shared.parts).toMatchObject([
      { key: first?.key, amount: 700 },
      { key: second?.key, amount: 800 },
    ]);
  });

  it('does not split what was given a category by hand', () => {
    const draft = draftWith({ amount: 1000, categoryId: 'gifts' });
    const byRules = {
      subtransactions: [{ amount: -1000, category: 'groceries' }],
    };
    expect(fill(draft, byRules, ['categoryId'])).toEqual(draft);
    expect(fill(draft, byRules).parts).toHaveLength(1);
  });

  it('leaves a split that was made by hand', () => {
    const draft = draftWith({ amount: 1000, parts: [newPart()] });
    const filled = fill(
      draft,
      { subtransactions: [{ amount: -1000, category: 'groceries' }] },
      ['parts'],
    );
    expect(filled.parts).toBe(draft.parts);
  });
});
