import { describe, expect, it } from 'vitest';

import type { NewCustomReport } from '../types';

import { customReport, type CustomReportRow } from './customReport';
import { defaultCustomReport } from './defaultCustomReport';
import { reportData, transfer } from './testData';

const data = reportData(
  [
    { date: '2026-10-03', amount: -500, notes: 'Pizza #treat' },
    { date: '2026-10-04', amount: 200, category: 'food' },
    { date: '2026-12-01', amount: 5000 },
    { date: '2026-12-02', amount: -3000, category: 'rent' },
    { date: '2026-12-03', amount: -70, category: null },
    { date: '2026-12-04', amount: -40, category: 'old' },
    ...transfer('savings', 900, '2026-12-05'),
    { date: '2026-12-06', amount: -10, account: 'mortgage', category: null },
  ],
  {
    tags: [
      { id: '1', tag: 'treat', color: null, description: null, hidden: false },
    ],
  },
);

const run = (changes: Partial<NewCustomReport>) =>
  customReport(data, { ...defaultCustomReport, ...changes }, []);

const values = (rows: CustomReportRow[] = []) =>
  rows.map(({ id, value }) => [id, value]);

describe('customReport', () => {
  it('groups by category, with rows for what has none', () => {
    const { rows, total } = run({});
    expect(values(rows)).toEqual([
      ['rent', 3000],
      ['transfers', 900],
      ['food', 500],
      ['uncategorized', 70],
      ['old', 40],
    ]);
    expect(total).toMatchObject({
      value: 4510,
      payments: -4510,
      deposits: 6100,
    });
  });

  it('shows and hides what was asked', () => {
    const { rows } = run({
      showUncategorized: false,
      showHiddenCategories: false,
      showOffBudget: true,
      showEmpty: true,
      sortBy: 'budget',
    });
    expect(values(rows)).toEqual([
      ['food', 500],
      ['rent', 3000],
      ['salary', 0],
      ['off-budget', 10],
    ]);
  });

  it.each([
    ['Deposit', 200],
    ['Net', -300],
    ['Net Payment', 300],
    ['Net Deposit', 0],
  ] as const)('counts %s', (balanceType, expected) => {
    const conditions = [
      { field: 'category', op: 'is', value: 'food' } as const,
    ];
    expect(run({ balanceType, conditions }).total.value).toBe(expected);
  });

  it('puts categories inside their group', () => {
    const { rows } = run({ groupBy: 'CategoryGroup' });
    expect(values(rows)).toEqual([
      ['living', 3540],
      ['other-money', 970],
    ]);
    expect(values(rows[0]?.categories)).toEqual([
      ['rent', 3000],
      ['food', 500],
      ['old', 40],
    ]);
  });

  it('groups by tag without counting an amount twice', () => {
    const { rows } = run({ groupBy: 'Tag' });
    expect(rows.map(({ name, value }) => [name, value])).toEqual([
      [null, 4010],
      ['#treat', 500],
    ]);
  });

  it('trims empty intervals at the start and the end only', () => {
    const { intervals, rows } = run({ trimIntervals: true });
    expect(intervals.map(({ interval, value }) => [interval, value])).toEqual([
      ['2026-10', 500],
      ['2026-11', 0],
      ['2026-12', 4010],
    ]);
    expect(rows[0]?.intervals).toHaveLength(3);
  });

  it('shows intervals without rows when it groups by them', () => {
    const report = run({
      groupBy: 'Interval',
      interval: 'Quarterly',
      dateRange: 'Last 6 months',
    });
    expect(report.rows).toEqual([]);
    expect(report.intervals.map(({ interval }) => interval)).toEqual([
      '2026-04',
      '2026-07',
      '2026-10',
    ]);
  });
});
