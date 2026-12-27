import { describe, expect, it } from 'vitest';

import { buildLines, toCandidate } from './importLines';

import type { ImportOutcome, Transaction } from '@/data';

const candidate = { date: '2026-12-26', amount: -5240 };

const existing: Transaction = {
  id: 'there',
  account: 'checking',
  date: '2026-12-25',
  amount: -5240,
  payee: null,
  category: null,
  notes: null,
  imported_id: null,
  imported_payee: null,
  transfer_id: null,
  cleared: false,
  reconciled: false,
  is_parent: false,
  is_child: false,
  parent_id: null,
  schedule: null,
  sort_order: 0,
  starting_balance_flag: false,
  subtransactions: [],
  error: null,
};

const lineFor = (outcome: ImportOutcome, choice?: 'add' | 'update' | 'skip') =>
  buildLines({
    candidates: [candidate],
    rows: [3],
    outcomes: [outcome],
    choices: new Map(choice ? [[3, choice]] : []),
  });

describe('the lines of an import', () => {
  it('counts a change nobody sees as nothing new', () => {
    const [line] = lineFor({
      status: 'updates',
      existing,
      changes: { imported_id: 'bank-1', imported_payee: 'SHELL 7781' },
    });
    expect(line).toMatchObject({ row: 3, group: 'known', choice: 'skip' });
  });

  it('updates what the file knows more about', () => {
    const [line] = lineFor({
      status: 'updates',
      existing,
      changes: { cleared: true },
    });
    expect(line).toMatchObject({ group: 'richer', choice: 'update' });
  });

  it('drops a choice that does not fit any more', () => {
    const [line] = lineFor({ status: 'unchanged', existing }, 'update');
    expect(line?.choice).toBe('skip');
  });

  it('adds a known line a second time when asked', () => {
    const [line] = lineFor({ status: 'locked', existing }, 'add');
    expect(line && toCandidate(line)).toMatchObject({
      forceAddTransaction: true,
      skipTransaction: false,
    });
  });
});
