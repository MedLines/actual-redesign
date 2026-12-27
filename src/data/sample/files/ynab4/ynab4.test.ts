import { describe, expect, it } from 'vitest';

import { createMemoryStorage, createSampleBudgetSource } from '../..';
import { writeZip } from '../../../zip';

import type { Ynab4Budget } from './types';

const budget: Ynab4Budget = {
  accounts: [
    {
      entityId: 'a-savings',
      accountName: 'Savings',
      onBudget: false,
      hidden: true,
      sortableIndex: 2,
    },
    {
      entityId: 'a-checking',
      accountName: 'Checking',
      onBudget: true,
      hidden: false,
      sortableIndex: 1,
    },
    {
      entityId: 'a-old',
      accountName: 'Old',
      onBudget: true,
      hidden: false,
      sortableIndex: 3,
      isTombstone: true,
    },
  ],
  masterCategories: [
    {
      entityId: 'g-hidden',
      name: 'Hidden Categories',
      type: 'OUTFLOW',
      sortableIndex: 9,
      subCategories: [
        {
          entityId: 'c-gym',
          name: 'Fun ` Gym ` c-gym',
          sortableIndex: 0,
        },
      ],
    },
    {
      entityId: 'g-home',
      name: 'Home',
      note: 'Shared',
      type: 'OUTFLOW',
      sortableIndex: 1,
      subCategories: [
        { entityId: 'c-rent', name: 'Rent', sortableIndex: 2 },
        { entityId: 'c-food', name: 'Food', sortableIndex: 1 },
      ],
    },
    { entityId: 'g-empty', name: 'Empty', type: 'OUTFLOW', sortableIndex: 2 },
  ],
  payees: [
    {
      entityId: 'p-shop',
      name: 'Shop',
      renameConditions: [{ entityId: 'r-1' }],
    },
    {
      entityId: 'p-savings',
      name: 'Transfer : Savings',
      targetAccountId: 'a-savings',
    },
    { entityId: 'p-gone', name: 'Gone', isTombstone: true },
  ],
  transactions: [
    {
      entityId: 't-pay',
      accountId: 'a-checking',
      date: '2026-10-01',
      amount: 2000,
      categoryId: 'Category/__ImmediateIncome__',
      cleared: 'Reconciled',
    },
    {
      entityId: 't-split',
      accountId: 'a-checking',
      date: '2026-10-02',
      amount: -70.1,
      payeeId: 'p-shop',
      categoryId: 'Category/__Split__',
      cleared: 'Uncleared',
      subTransactions: [
        {
          entityId: 's-food',
          amount: -20.1,
          categoryId: 'c-food',
          memo: 'Bread',
        },
        {
          entityId: 's-savings',
          amount: -50,
          targetAccountId: 'a-savings',
          transferTransactionId: 't-saved',
        },
        { entityId: 's-gone', amount: -1, isTombstone: true },
      ],
    },
    {
      entityId: 't-saved',
      accountId: 'a-savings',
      date: '2026-10-02',
      amount: 50,
      targetAccountId: 'a-checking',
      transferTransactionId: 's-savings',
      cleared: 'Cleared',
    },
    {
      entityId: 't-old',
      accountId: 'a-old',
      date: '2026-10-02',
      amount: 5,
      cleared: 'Cleared',
    },
  ],
  scheduledTransactions: [{ entityId: 'x-1' }],
  monthlyBudgets: [
    {
      month: '2026-11-01',
      monthlySubCategoryBudgets: [
        {
          categoryId: 'c-rent',
          budgeted: 900,
          overspendingHandling: 'AffectsBuffer',
        },
      ],
    },
    {
      month: '2026-10-01',
      note: 'First month',
      monthlySubCategoryBudgets: [
        {
          categoryId: 'c-rent',
          budgeted: 850.5,
          overspendingHandling: 'Confined',
          note: 'Went up',
        },
        {
          categoryId: 'c-food',
          budgeted: 10,
          overspendingHandling: 'Confined',
        },
      ],
    },
  ],
};

const FOLDER = 'Home~1A2B.ynab4';

function zipOf(contents: object): Uint8Array {
  const device = (deviceGUID: string, knowledge: string) => ({
    deviceGUID,
    knowledge,
    hasFullKnowledge: true,
  });
  const files = {
    'Budget.ymeta': { relativeDataFolderName: 'data1' },
    'data1/devices/A.ydevice': device('OLD', 'A-10,B-2'),
    'data1/devices/B.ydevice': device('NEW', 'A-10,B-30'),
    'data1/OLD/Budget.yfull': {},
    'data1/NEW/Budget.yfull': contents,
  };
  return writeZip(
    Object.entries(files).map(([name, value]) => ({
      name: `${FOLDER}/${name}`,
      bytes: new TextEncoder().encode(JSON.stringify(value)),
    })),
  );
}

async function openImported() {
  const source = createSampleBudgetSource({ storage: createMemoryStorage() });
  const result = await source.importBudget(zipOf(budget), {
    type: 'ynab4',
    filename: `${FOLDER}.zip`,
  });
  return { source, result };
}

describe('a YNAB 4 budget', () => {
  it('says what came in and what did not', async () => {
    const { result } = await openImported();
    expect(result.name).toBe('Home 2');
    expect(result.counts).toEqual({
      accounts: 2,
      categoryGroups: 2,
      categories: 3,
      payees: 1,
      transactions: 3,
      budgetMonths: 2,
      rules: 0,
      schedules: 0,
      tags: 0,
    });
    expect(result.leftOut).toEqual([
      { what: 'accounts', reason: 'deleted', count: 1 },
      { what: 'categoryGroups', reason: 'empty', count: 1 },
      { what: 'payees', reason: 'deleted', count: 1 },
      { what: 'rules', reason: 'not-supported', count: 1 },
      { what: 'transactions', reason: 'account-deleted', count: 1 },
      { what: 'schedules', reason: 'not-supported', count: 1 },
    ]);
  });

  it('keeps the order of accounts and categories', async () => {
    const { source } = await openImported();
    expect(await source.getAccounts()).toMatchObject([
      { name: 'Checking', offbudget: false, closed: false },
      { name: 'Savings', offbudget: true, closed: true },
    ]);
    const groups = await source.getCategoryGroups();
    expect(
      groups.map(({ name, categories }) => [
        name,
        categories?.map(c => c.name),
      ]),
    ).toEqual([
      ['Home', ['Food', 'Rent']],
      ['Hidden Categories', ['Fun/Gym']],
      ['Income', ['Income', 'Starting Balances']],
    ]);
  });

  it('keeps splits, transfers and what is cleared', async () => {
    const { source } = await openImported();
    const transactions = await source.getTransactions();
    const payees = await source.getPayees();
    const payeeName = (id: string | null | undefined) =>
      payees.find(payee => payee.id === id)?.name;
    const saved = transactions.find(({ amount }) => amount === 5000);
    const split = transactions.find(({ is_parent }) => is_parent);
    const [food, transfer] = split?.subtransactions ?? [];

    expect(split).toMatchObject({ amount: -7010, error: null, cleared: false });
    expect(food).toMatchObject({ amount: -2010, notes: 'Bread' });
    expect(payeeName(food?.payee)).toBe('Shop');
    expect(payeeName(transfer?.payee)).toBe('Savings');
    expect(transfer?.transfer_id).toBe(saved?.id);
    expect(saved).toMatchObject({ transfer_id: transfer?.id, category: null });
    expect(payeeName(saved?.payee)).toBe('Checking');
    expect(transactions.find(({ amount }) => amount === 200000)).toMatchObject({
      cleared: true,
      reconciled: true,
    });
  });

  it('carries overspending on until a month says otherwise', async () => {
    const { source } = await openImported();
    const read = async (month: string) => {
      const { categoryGroups } = await source.getBudgetMonth(month);
      return Object.fromEntries(
        categoryGroups
          .flatMap(group => (group.is_income ? [] : group.categories))
          .map(category => [category.name, category]),
      );
    };
    const october = await read('2026-10');
    expect(october.Rent).toMatchObject({ budgeted: 85050, carryover: true });
    const november = await read('2026-11');
    expect(november.Rent).toMatchObject({ budgeted: 90000, carryover: false });
    expect(november.Food).toMatchObject({ budgeted: 0, carryover: true });
    expect((await read('2026-12')).Food).toMatchObject({ carryover: true });

    const rent = october.Rent?.id ?? '';
    expect(await source.getNote('budget-2026-10')).toMatchObject({
      note: 'First month',
    });
    expect(await source.getNote(`${rent}-2026-10`)).toMatchObject({
      note: 'Went up',
    });
  });

  it('refuses a zip without a budget', async () => {
    const { source } = await openImported();
    for (const file of [zipOf({}), writeZip([])]) {
      await expect(
        source.importBudget(file, { type: 'ynab4', filename: 'a.zip' }),
      ).rejects.toMatchObject({ code: 'invalid-file' });
    }
  });
});
