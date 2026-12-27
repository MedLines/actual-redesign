import { describe, expect, it } from 'vitest';

import { columnsToFold } from './foldedColumns';

import type { TableColumn } from '@/design-system';

const columns: TableColumn[] = [
  'check',
  'date',
  'account',
  'payee',
  'notes',
  'category',
  'payment',
  'deposit',
  'cleared',
].map(id => ({ id, label: id, width: 'text' }));

describe('columnsToFold', () => {
  it('lets the notes go first and the account after them', () => {
    expect([...columnsToFold(columns, 1200)]).toEqual([]);
    expect([...columnsToFold(columns, 740)]).toEqual(['notes']);
    expect([...columnsToFold(columns, 640)]).toEqual(['notes', 'account']);
  });

  it('only folds what is there', () => {
    const ofOneAccount = columns.filter(({ id }) => id !== 'account');
    expect([...columnsToFold(ofOneAccount, 500)]).toEqual(['notes']);
  });
});
