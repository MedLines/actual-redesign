import { beforeAll, describe, expect, it } from 'vitest';

import type { BudgetSource } from '../BudgetSource';
import { withStatus } from '../schedules/upcoming';
import type { BudgetMonth, EnvelopeBudgetMonth } from '../types';

import type { SampleBudget } from './createSampleBudgetSource';

import { createMemoryStorage, createSampleBudgetSource } from '.';

import { sum } from '@/lib/money';

function open(budget: SampleBudget): BudgetSource {
  return createSampleBudgetSource({ budget, storage: createMemoryStorage() });
}

function envelope(month: BudgetMonth): EnvelopeBudgetMonth {
  if (month.type !== 'envelope') throw new Error('Not an envelope budget');
  return month;
}

async function balances(source: BudgetSource): Promise<Record<string, number>> {
  const accounts = await source.getAccounts();
  return Object.fromEntries(
    await Promise.all(
      accounts.map(async ({ id, name }) => [
        name,
        await source.getAccountBalance(id),
      ]),
    ),
  );
}

describe('the home budget', () => {
  let source: BudgetSource;
  beforeAll(() => {
    source = open('home');
  });

  it.each([
    // month, income, budgeted, spent, overspent before, to budget, balance
    ['2026-09', 324000, -325423, -237685, 0, 0, 300720],
    ['2026-10', 330500, -330500, -246600, 0, 0, 384620],
    ['2026-11', 330500, -330500, -254450, 0, 0, 460670],
    ['2026-12', 346530, -330500, -240821, -1230, 14800, 551579],
    ['2027-01', 0, 0, 0, -780, 14020, 552359],
  ])(
    'adds up in %s',
    async (
      month,
      totalIncome,
      totalBudgeted,
      totalSpent,
      lastMonthOverspent,
      toBudget,
      totalBalance,
    ) => {
      expect(envelope(await source.getBudgetMonth(month))).toMatchObject({
        totalIncome,
        totalBudgeted,
        totalSpent,
        lastMonthOverspent,
        toBudget,
        totalBalance,
      });
    },
  );

  it('never budgets more than there is, all year', async () => {
    const months = await source.getBudgetMonths();
    for (const month of months) {
      const { toBudget } = envelope(await source.getBudgetMonth(month));
      expect(toBudget, month).toBeGreaterThanOrEqual(0);
    }
  });

  it('has the balances of its accounts', async () => {
    const byName = await balances(source);
    expect(byName).toEqual({
      Checking: 221436,
      Savings: 386223,
      'Credit card': -41280,
      Pension: 1845000,
      'Car loan': -390000,
    });
    expect(sum(Object.values(byName))).toBe(2021379);
  });

  it('links payments to their schedules', async () => {
    const schedules = withStatus(
      await source.getSchedules(),
      await source.getTransactions(),
      source.today(),
    );
    expect(schedules.map(({ status }) => status)).toEqual([
      'missed',
      'due',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
      'scheduled',
      'scheduled',
      'scheduled',
    ]);
    const rent = schedules.find(({ name }) => name === 'Rent');
    const payments = (await source.getTransactions('checking')).filter(
      ({ schedule }) => schedule === rent?.id,
    );
    expect(payments).toHaveLength(12);
  });
});

describe('the worst budget', () => {
  it('has more budgeted than there is', async () => {
    const source = open('worst');
    const month = envelope(await source.getBudgetMonth('2026-12'));
    expect(month.toBudget).toBe(-125000);
    const names = (await source.getCategories()).map(({ id }) => id);
    expect(new Set(names).size).toBe(names.length);
    expect(await balances(source)).toMatchObject({
      HSBC: -1280,
      Mortgage: -31250000,
    });
  });
});

describe('the empty budget', () => {
  it('has its starting balance to budget', async () => {
    const month = envelope(await open('empty').getBudgetMonth('2026-12'));
    expect(month).toMatchObject({ toBudget: 214000, totalBudgeted: 0 });
  });
});
