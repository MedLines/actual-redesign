import { describe, expect, it } from 'vitest';

import { createMemoryStorage, createSampleBudgetSource } from '../..';

import type { Ynab5Budget } from './types';

const budget: Ynab5Budget = {
  name: 'Flat',
  accounts: [
    {
      id: 'a-checking',
      name: 'Checking',
      on_budget: true,
      closed: false,
      note: 'Joint',
    },
    { id: 'a-loan', name: 'Loan', on_budget: false, closed: true },
    {
      id: 'a-gone',
      name: 'Gone',
      on_budget: true,
      closed: false,
      deleted: true,
    },
  ],
  payees: [
    { id: 'p-start', name: 'Starting Balance' },
    { id: 'p-shop', name: 'Shop' },
    { id: 'p-loan', name: 'Transfer : Loan', transfer_account_id: 'a-loan' },
  ],
  payee_locations: [{ id: 'l-1' }],
  category_groups: [
    { id: 'g-internal', name: 'Internal Master Category', hidden: false },
    { id: 'g-cards', name: 'Credit Card Payments', hidden: false },
    { id: 'g-bills', name: 'Bills', hidden: false },
    { id: 'g-old', name: 'bills', hidden: true },
  ],
  categories: [
    {
      id: 'c-income',
      category_group_id: 'g-internal',
      name: 'Inflow: Ready to Assign',
      hidden: false,
      budgeted: 0,
    },
    {
      id: 'c-none',
      category_group_id: 'g-internal',
      name: 'Uncategorized',
      hidden: false,
      budgeted: 0,
    },
    {
      id: 'c-card',
      category_group_id: 'g-cards',
      name: 'Visa',
      hidden: false,
      budgeted: 0,
    },
    {
      id: 'c-power',
      category_group_id: 'g-bills',
      name: 'Power',
      hidden: false,
      budgeted: 0,
      goal_type: 'MF',
    },
    {
      id: 'c-water',
      category_group_id: 'g-bills',
      name: 'Water',
      hidden: true,
      budgeted: 0,
      note: 'Every quarter',
    },
  ],
  months: [
    {
      month: '2026-11-01',
      note: 'Cold',
      categories: [
        {
          id: 'c-power',
          category_group_id: 'g-bills',
          name: 'Power',
          hidden: false,
          budgeted: 80550,
        },
        {
          id: 'c-card',
          category_group_id: 'g-cards',
          name: 'Visa',
          hidden: false,
          budgeted: 5000,
        },
      ],
    },
  ],
  transactions: [
    {
      id: 't-start',
      account_id: 'a-checking',
      date: '2026-11-01',
      amount: 1000000,
      cleared: 'reconciled',
      payee_id: 'p-start',
      category_id: 'c-income',
    },
    {
      id: 't-split',
      account_id: 'a-checking',
      date: '2026-11-03',
      amount: -90000,
      cleared: 'cleared',
      payee_id: 'p-shop',
      memo: 'Bills',
      flag_color: 'red',
      flag_name: 'Home',
      import_id: 'YNAB:1',
    },
    {
      id: 't-loan',
      account_id: 'a-loan',
      date: '2026-11-03',
      amount: 60000,
      cleared: 'uncleared',
      transfer_account_id: 'a-checking',
      memo: 'Loan',
      flag_color: 'blue',
      flag_name: 'Home',
    },
    {
      id: 't-out',
      account_id: 'a-checking',
      date: '2026-11-04',
      amount: -10000,
      cleared: 'cleared',
      transfer_account_id: 'a-loan',
      transfer_transaction_id: 't-in',
    },
    {
      id: 't-in',
      account_id: 'a-loan',
      date: '2026-11-04',
      amount: 10000,
      cleared: 'cleared',
      transfer_account_id: 'a-checking',
      transfer_transaction_id: 't-out',
      flag_color: 'green',
    },
    {
      id: 't-gone',
      account_id: 'a-checking',
      date: '2026-11-04',
      amount: -1000,
      cleared: 'cleared',
      deleted: true,
    },
  ],
  subtransactions: [
    {
      id: 's-power',
      transaction_id: 't-split',
      amount: -30000,
      category_id: 'c-power',
    },
    {
      id: 's-loan',
      transaction_id: 't-split',
      amount: -60000,
      transfer_account_id: 'a-loan',
      memo: 'Loan',
    },
  ],
  scheduled_transactions: [
    {
      id: 'x-power',
      account_id: 'a-checking',
      payee_id: 'p-shop',
      category_id: 'c-power',
      amount: -45000,
      memo: 'Power bill',
      date_first: '2026-10-31',
      date_next: '2026-12-31',
      frequency: 'monthly',
    },
    {
      id: 'x-both',
      account_id: 'a-checking',
      payee_id: 'p-shop',
      amount: -20000,
      memo: 'power bill',
      date_first: '2026-12-05',
      date_next: '2026-12-05',
      frequency: 'twiceAMonth',
    },
    {
      id: 'x-nobody',
      account_id: 'a-checking',
      amount: -1000,
      date_first: '2026-12-05',
      date_next: '2026-12-05',
      frequency: 'never',
    },
  ],
  scheduled_subtransactions: [
    {
      id: 'y-1',
      scheduled_transaction_id: 'x-both',
      amount: -15000,
      category_id: 'c-water',
    },
    {
      id: 'y-2',
      scheduled_transaction_id: 'x-both',
      amount: -5000,
      transfer_account_id: 'a-loan',
      memo: 'Extra',
    },
  ],
};

const encode = (value: unknown) =>
  new TextEncoder().encode(JSON.stringify(value));

async function openImported() {
  const source = createSampleBudgetSource({ storage: createMemoryStorage() });
  const result = await source.importBudget(encode({ data: { plan: budget } }), {
    type: 'ynab5',
    filename: 'export.json',
  });
  const categories = await source.getCategories();
  const categoryId = (name: string) =>
    categories.find(category => category.name === name)?.id;
  return { source, result, categoryId };
}

describe('a budget of the YNAB API', () => {
  it('says what came in and what did not', async () => {
    const { result } = await openImported();
    expect(result.name).toBe('Flat');
    expect(result.counts).toEqual({
      accounts: 2,
      categoryGroups: 2,
      categories: 2,
      payees: 2,
      transactions: 5,
      budgetMonths: 1,
      rules: 0,
      schedules: 2,
      tags: 3,
    });
    expect(result.leftOut).toEqual([
      { what: 'accounts', reason: 'deleted', count: 1 },
      { what: 'categories', reason: 'built-in', count: 2 },
      { what: 'goals', reason: 'not-supported', count: 1 },
      { what: 'payeeLocations', reason: 'not-supported', count: 1 },
      { what: 'transactions', reason: 'deleted', count: 1 },
      { what: 'schedules', reason: 'incomplete', count: 1 },
    ]);
  });

  it('gives hidden categories and repeated names their own name', async () => {
    const { source } = await openImported();
    const groups = await source.getCategoryGroups();
    expect(groups.map(({ name, hidden }) => [name, hidden])).toEqual([
      ['Bills', false],
      ['bills (hidden)', true],
      ['Income', false],
    ]);
    expect(groups[0]?.categories).toMatchObject([
      { name: 'Power', hidden: false },
      { name: 'Water (hidden)', hidden: true },
    ]);
  });

  it('joins the halves of transfers, also from inside a split', async () => {
    const { source, categoryId } = await openImported();
    const transactions = await source.getTransactions();
    const withAmount = (amount: number) =>
      transactions.find(transaction => transaction.amount === amount);
    const split = withAmount(-9000);
    const [power, loan] = split?.subtransactions ?? [];

    expect(split).toMatchObject({
      notes: 'Bills #Home-red',
      imported_id: 'YNAB:1',
      error: null,
    });
    expect(power).toMatchObject({
      category: categoryId('Power'),
      payee: split?.payee,
    });
    expect(loan?.transfer_id).toBe(withAmount(6000)?.id);
    expect(withAmount(6000)).toMatchObject({
      transfer_id: loan?.id,
      notes: 'Loan #Home-blue',
    });
    expect(withAmount(-1000)?.transfer_id).toBe(withAmount(1000)?.id);
    expect(withAmount(1000)?.transfer_id).toBe(withAmount(-1000)?.id);
    expect(withAmount(100000)).toMatchObject({
      category: categoryId('Starting Balances'),
      payee: null,
      reconciled: true,
    });
  });

  it('brings budgets and notes', async () => {
    const { source, result } = await openImported();
    const month = await source.getBudgetMonth('2026-11');
    expect(month.totalBudgeted).toBe(-8055);
    expect(await source.getNote('budget-2026-11')).toMatchObject({
      note: 'Cold',
    });
    const [checking] = await source.getAccounts();
    expect(await source.getNote(`account-${checking?.id}`)).toMatchObject({
      note: 'Joint',
    });
    expect(result.id).toBe((await source.getCurrentBudget())?.id);
  });

  it('turns scheduled transactions into schedules with a rule', async () => {
    const { source, categoryId } = await openImported();
    const schedules = await source.getSchedules();
    expect(schedules).toMatchObject([
      {
        name: 'Power bill',
        amount: -4500,
        amountOp: 'is',
        date: { frequency: 'monthly', patterns: [{ type: 'day', value: -1 }] },
      },
      {
        name: 'power bill (1)',
        date: {
          patterns: [
            { type: 'day', value: 5 },
            { type: 'day', value: 20 },
          ],
        },
      },
    ]);
    const rules = await source.getRules();
    const actionsOf = (index: number) =>
      rules.find(({ id }) => id === schedules[index]?.rule)?.actions;
    expect(actionsOf(0)).toContainEqual({
      op: 'set',
      field: 'category',
      value: categoryId('Power'),
    });
    expect(actionsOf(1)).toContainEqual({
      op: 'set-split-amount',
      value: -500,
      options: { splitIndex: 2, method: 'fixed-amount' },
    });
  });

  it('reads the older files, and refuses other ones', async () => {
    const { source } = await openImported();
    const options = { type: 'ynab5', filename: 'a.json' } as const;
    const { name } = await source.importBudget(encode({ budget }), options);
    expect(name).toBe('Flat 2');
    for (const file of [encode({ accounts: [] }), encode(null)]) {
      await expect(source.importBudget(file, options)).rejects.toMatchObject({
        code: 'invalid-file',
      });
    }
  });
});
