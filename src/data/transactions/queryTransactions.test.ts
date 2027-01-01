import { describe, expect, it } from 'vitest';

import { reportData, transfer } from '../reports/testData';
import type { Transaction } from '../types';

import {
  needsCategory,
  queryTransactions,
  runningBalances,
  totalsByAccount,
  type TransactionQuery,
} from './queryTransactions';

const { transactions, context, accounts } = reportData([
  { id: 'plain', date: '2026-12-01', amount: -2050, notes: 'Weekly shop' },
  { id: 'open', date: '2026-12-02', amount: -300, category: null },
  ...transfer('savings', 500, '2026-12-03'),
  ...transfer('mortgage', 900, '2026-12-04'),
  { id: 'pay', date: '2026-12-05', amount: 9000, cleared: false },
]);

const byId = new Map(accounts.map(account => [account.id, account]));

const find = (query: TransactionQuery, rows = transactions) => {
  const list = queryTransactions(rows, query, context, byId);
  return { ids: list.transactions.map(({ id }) => id), total: list.total };
};

/** A shop of 1,000, of which 700 is rent. */
const [first] = transactions;
const split: Transaction[] = first
  ? [
      {
        ...first,
        id: 'split',
        amount: -1000,
        category: null,
        is_parent: true,
        subtransactions: [
          { ...first, id: 'part-1', amount: -700, category: 'rent' },
          { ...first, id: 'part-2', amount: -300, category: 'food' },
        ],
      },
    ]
  : [];

describe('queryTransactions', () => {
  it('asks a category for spending, and for transfers that leave the budget', () => {
    const waiting = transactions.filter(row => needsCategory(row, context));
    expect(waiting.map(({ id }) => id)).toEqual(['open', 'out-2026-12-04']);
    expect(find({ scope: 'uncategorized' }).ids).toEqual([
      'open',
      'out-2026-12-04',
    ]);
  });

  it('narrows to accounts and dates', () => {
    expect(find({ scope: 'off-budget' }).ids).toEqual(['in-2026-12-04']);
    expect(find({ accountId: 'savings' }).total).toBe(500);
    expect(find({ start: '2026-12-02', end: '2026-12-03' }).ids).toHaveLength(
      3,
    );
  });

  it('searches names, notes and amounts', () => {
    expect(find({ search: 'WEEKLY' }).ids).toEqual(['plain']);
    expect(find({ search: '20.50' }).ids).toEqual(['plain']);
    expect(find({ search: 'mortgage' }).ids).toEqual([
      'out-2026-12-04',
      'in-2026-12-04',
    ]);
  });

  it('finds the parts of a split that have none of the tags', () => {
    const conditions = [
      { field: 'notes', op: 'hasNoneOfTags', value: '#trip' } as const,
    ];
    const withNotes = (whole: string | null, part: string | null) =>
      split.map(row => ({
        ...row,
        notes: whole,
        subtransactions: row.subtransactions.map((item, index) => ({
          ...item,
          notes: index === 0 ? part : null,
        })),
      }));
    expect(find({ conditions }, withNotes(null, '#trip')).total).toBe(-300);
    expect(find({ conditions }, withNotes('#trip', null)).ids).toEqual([]);
  });

  it('finds the parts of a split by what the whole says too', () => {
    const rows = split.map(row => ({
      ...row,
      notes: 'Dinner #work',
      subtransactions: row.subtransactions.map(part => ({
        ...part,
        notes: null,
      })),
    }));
    const noneOf = {
      field: 'notes',
      op: 'hasNoneOfTags',
      value: '#home',
    } as const;
    for (const other of [
      { field: 'notes', op: 'hasTags', value: '#work' },
      { field: 'notes', op: 'hasAnyTag', value: '#work #trip' },
      { field: 'notes', op: 'contains', value: 'dinner' },
      { field: 'notes', op: 'matches', value: '^dinner' },
      { field: 'notes', op: 'is', value: 'dinner #work' },
    ] as const) {
      expect(find({ conditions: [other, noneOf] }, rows).total).toBe(-1000);
    }
    const isNothing = { field: 'notes', op: 'is', value: null } as const;
    const both = [isNothing, noneOf];
    expect(find({ conditions: both }, rows).total).toBe(-1000);
  });

  it('adds up only the parts of a split that match', () => {
    const rent = [{ field: 'category', op: 'is', value: 'rent' } as const];
    expect(find({ conditions: rent }, split)).toEqual({
      ids: ['split'],
      total: -700,
    });
    expect(find({}, split).total).toBe(-1000);
  });

  it('sorts by amount', () => {
    const sort = { field: 'amount', direction: 'descending' } as const;
    const { ids } = find({ accountId: 'checking', sort });
    expect([ids[0], ids.at(-1)]).toEqual(['pay', 'plain']);
  });
});

describe('balances', () => {
  it('separates cleared from uncleared', () => {
    expect(totalsByAccount(transactions).get('checking')).toEqual({
      balance: 5250,
      cleared: -3750,
      uncleared: 9000,
    });
  });

  it('runs from the oldest to the newest', () => {
    const own = transactions.filter(({ account }) => account === 'checking');
    const running = runningBalances(own.toReversed());
    expect(running.get('plain')).toBe(-2050);
    expect(running.get('open')).toBe(-2350);
    expect(running.get('pay')).toBe(5250);
  });
});
