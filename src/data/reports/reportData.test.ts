import { describe, expect, it } from 'vitest';

import type { RuleCondition } from '../types';

import { filterTransactions, transactionsForReports } from './reportData';
import { reportData } from './testData';

const data = reportData([
  { id: 'trip', date: '2026-12-01', amount: -1000, notes: 'Oslo #trip' },
]);
const [whole] = data.transactions;
const rows = whole
  ? transactionsForReports([
      {
        ...whole,
        is_parent: true,
        subtransactions: [
          { ...whole, id: 'food', amount: -700, notes: null },
          { ...whole, id: 'gift', amount: -300, notes: '#gift' },
        ],
      },
    ])
  : [];

const found = (condition: RuleCondition) =>
  filterTransactions(
    { ...data, transactions: rows },
    { conditions: [condition] },
  ).map(({ id }) => id);

describe('filterTransactions', () => {
  it('gives the parts of a split the tags of the whole', () => {
    const notes = { field: 'notes' } as const;
    expect(found({ ...notes, op: 'hasNoneOfTags', value: '#trip' })).toEqual(
      [],
    );
    expect(found({ ...notes, op: 'hasNoneOfTags', value: '#gift' })).toEqual([
      'food',
    ]);
    expect(found({ ...notes, op: 'hasTags', value: '#trip #gift' })).toEqual([
      'gift',
    ]);
    expect(found({ ...notes, op: 'contains', value: 'oslo' })).toEqual([
      'gift',
      'food',
    ]);
  });
});
