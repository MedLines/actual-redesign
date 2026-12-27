import { describe, expect, it } from 'vitest';

import type { TimeFrame } from '../types';

import { accountTransfers } from './accountTransfers';
import { spentFlowReport } from './moneyFlow';
import { reportData, transfer } from './testData';

const months = (start: string, end: string): TimeFrame => ({
  start,
  end,
  mode: 'static',
});

describe('spentFlowReport', () => {
  it('leads the same amount in and out', () => {
    const data = reportData([
      { date: '2026-12-01', amount: 5000 },
      { date: '2026-12-02', amount: -3000, category: 'rent' },
      { date: '2026-12-03', amount: -100 },
      { date: '2026-12-04', amount: -50, category: null },
      ...transfer('savings', 900, '2026-12-05'),
    ]);
    const { nodes, links, total } = spentFlowReport(data, {
      timeFrame: months('2026-12', '2026-12'),
      categoryPercentage: 5,
    });
    expect(total).toBe(5000);
    expect(nodes.map(({ kind, amount }) => [kind, amount])).toEqual([
      ['source', 5000],
      ['available', 5000],
      ['category-group', 3100],
      ['category', 3000],
      ['other', 100],
      ['uncategorized', 50],
      ['kept', 1850],
    ]);
    const outOfMiddle = links.filter(({ from }) => from === 'available');
    expect(outOfMiddle.reduce((all, { amount }) => all + amount, 0)).toBe(5000);
  });

  it('splits what went out by account, with refunds taken off', () => {
    const report = spentFlowReport(
      reportData([
        { date: '2026-12-02', amount: -3000, category: 'rent' },
        { date: '2026-12-03', amount: -500, account: 'savings' },
        { date: '2026-12-04', amount: 100, category: 'food' },
        { date: '2026-12-05', amount: -50, category: null },
        { date: '2026-12-06', amount: -70, account: 'mortgage' },
        { date: '2026-12-07', amount: 40, category: 'old' },
      ]),
      { timeFrame: months('2026-12', '2026-12') },
    );
    expect(report.accounts).toEqual([
      {
        id: 'checking',
        name: 'Checking',
        amount: 2950,
        groups: [
          { id: 'living', name: 'Living', amount: 2900 },
          { id: 'uncategorized', name: null, amount: 50 },
        ],
      },
      {
        id: 'savings',
        name: 'Savings',
        amount: 500,
        groups: [{ id: 'living', name: 'Living', amount: 500 }],
      },
    ]);
    const group = report.nodes.find(({ kind }) => kind === 'category-group');
    expect(group?.amount).toBe(3400);
  });

  it('nets transfers between accounts on the budget', () => {
    const { transfers } = spentFlowReport(
      reportData([
        ...transfer('savings', 900, '2026-12-05'),
        ...transfer('mortgage', 300, '2026-12-06'),
        { id: 'a', date: '2026-12-07', amount: 200, transfer_id: 'b' },
        {
          id: 'b',
          date: '2026-12-07',
          amount: -200,
          account: 'savings',
          payee: 'to-checking',
          transfer_id: 'a',
        },
      ]),
      { timeFrame: months('2026-12', '2026-12') },
    );
    expect(transfers).toEqual([
      {
        from: 'checking',
        fromName: 'Checking',
        to: 'savings',
        toName: 'Savings',
        amount: 700,
      },
    ]);
  });
});

describe('accountTransfers', () => {
  it('cancels a circle over several accounts', () => {
    const move = (from: string, to: string, amount: number) => {
      const [out, into] = [`${from}-${to}`, `${to}-${from}-in`];
      const date = '2026-12-01';
      return [
        { id: out, date, amount: -amount, account: from, transfer_id: into },
        { id: into, date, amount, account: to, transfer_id: out },
      ];
    };
    const data = reportData([
      ...move('one', 'two', 500),
      ...move('two', 'three', 300),
      ...move('three', 'one', 400),
    ]);
    const left = accountTransfers(data.transactions, data);
    expect(left).toMatchObject([
      { from: 'one', to: 'two', amount: 200 },
      { from: 'three', to: 'one', amount: 100 },
    ]);
  });
});
