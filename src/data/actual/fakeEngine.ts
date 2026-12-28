import { BudgetSourceError } from '../BudgetSourceError';

import type { Engine } from './engine';
import type { EngineBudgetMonth, EngineTables } from './engineTypes';

const group = { id: 'food', name: 'Food', is_income: false, hidden: false };
const category = { ...group, id: 'groceries', name: 'Groceries' };

const tables: { [Name in keyof EngineTables]?: EngineTables[Name][] } = {
  accounts: [
    {
      ...{ id: 'everyday', name: 'Everyday', offbudget: false, closed: false },
      account_group_id: null,
      last_reconciled: null,
      account_sync_source: 'goCardless',
      bank_sync_status: null,
    },
  ],
  category_groups: [group],
  categories: [
    {
      ...category,
      group: 'food',
      goal_def: '[{"type":"simple","monthly":50}]',
    },
  ],
  payees: [
    {
      ...{ id: 'market', name: 'Corner Market', transfer_acct: null },
      favorite: false,
      learn_categories: true,
    },
  ],
  transactions: [
    transaction('whole', { amount: -5000, is_parent: true }),
    transaction('part-1', { amount: -3000, category: 'groceries' }),
    transaction('part-2', { amount: -2000 }),
  ],
  preferences: [
    { id: 'budgetType', value: 'rollover' },
    { id: 'numberFormat', value: 'dot-comma' },
  ],
  zero_budgets: [
    {
      ...{ month: 202612, category: 'groceries', amount: 4000 },
      ...{ carryover: 1, goal: 90_000, long_goal: 1 },
    },
  ],
};

function transaction(
  id: string,
  fields: Partial<EngineTables['transactions']>,
): EngineTables['transactions'] {
  const isPart = id.startsWith('part');
  return {
    ...{ id, account: 'everyday', date: '2026-12-03', amount: 0 },
    ...{ payee: 'market', category: null, notes: null, cleared: true },
    ...{ reconciled: false, imported_id: null, imported_payee: null },
    ...{ transfer_id: null, schedule: null, starting_balance_flag: false },
    ...{ sort_order: 1, is_parent: false, is_child: isPart },
    parent_id: isPart ? 'whole' : null,
    ...fields,
  };
}

const month: EngineBudgetMonth = {
  month: '2026-12',
  incomeAvailable: 10_000,
  lastMonthOverspent: 0,
  forNextMonth: 0,
  totalBudgeted: -4000,
  toBudget: 6000,
  fromLastMonth: 10_000,
  totalIncome: 0,
  totalSpent: -3000,
  totalBalance: 1000,
  categoryGroups: [
    {
      ...group,
      ...{ budgeted: 4000, spent: -3000, balance: 1000 },
      categories: [
        {
          ...category,
          group_id: 'food',
          ...{ budgeted: 4000, spent: -3000, balance: 1000, carryover: true },
        },
      ],
    },
  ],
};

/** Stands in for the code of Actual in tests, which need no browser this way. */
export function createFakeEngine(names = new Map<string, string>()) {
  const calls: string[] = [];
  let openId: string | null = null;
  const preferences = [...(tables.preferences ?? [])];
  const engine: Engine = {
    async importBudget(bytes) {
      calls.push('importBudget');
      if (bytes.length === 0) {
        throw new BudgetSourceError('invalid-file', 'Empty');
      }
      const id = `own-${crypto.randomUUID()}`;
      names.set(id, 'Olive Street');
      openId = id;
      return id;
    },
    async loadBudget(id) {
      calls.push('loadBudget');
      if (!names.has(id)) throw new Error('Not here');
      openId = id;
    },
    async closeBudget() {
      calls.push('closeBudget');
      openId = null;
    },
    async deleteBudget(id) {
      calls.push('deleteBudget');
      names.delete(id);
      // The real one closes the budget that is open, and does not say so.
      openId = null;
    },
    getBudgetNames: async () => new Map(names),
    exportBudget: async () => new Uint8Array([1, 2, 3]),
    readTable: async <Name extends keyof EngineTables>(name: Name) => {
      const rows = name === 'preferences' ? preferences : tables[name];
      return [...(rows ?? [])] as EngineTables[Name][];
    },
    getRules: async () => [],
    getTags: async () => [],
    getBudgetMonths: async () => ['2026-12'],
    async getBudgetMonth() {
      if (!openId) throw new Error('DB has been closed');
      return month;
    },
    readHeld: async () => ({}),
    readDeletedImports: async () => [],
    async setBudgetAmounts(amounts) {
      for (const { month: of, category: to, amount } of amounts) {
        calls.push(`setBudgetAmount ${of} ${to} ${amount}`);
      }
    },
    send: (async (name: string, args?: object) => {
      calls.push(name);
      if (name === 'preferences/save') preferences.push(args as never);
    }) as Engine['send'],
  };
  return { engine, calls, names };
}
