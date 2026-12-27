import { createConditionContext } from '../conditions/context';
import type {
  Account,
  Category,
  CategoryGroup,
  Payee,
  Transaction,
} from '../types';

import type { ReportData } from './reportData';

const accounts: Account[] = [
  { id: 'checking', name: 'Checking', offbudget: false },
  { id: 'savings', name: 'Savings', offbudget: false },
  { id: 'mortgage', name: 'Mortgage', offbudget: true },
].map(account => ({
  ...account,
  closed: false,
  account_group_id: null,
  last_reconciled: null,
  account_sync_source: null,
  account_id: null,
  bankName: null,
  mask: null,
  balance_current: null,
  last_sync: null,
  bank_sync_status: null,
}));

function category(id: string, group_id: string, changes = {}): Category {
  const is_income = group_id === 'income';
  return { id, name: id, group_id, is_income, hidden: false, ...changes };
}

const categoryGroups: CategoryGroup[] = [
  {
    id: 'living',
    name: 'Living',
    is_income: false,
    hidden: false,
    categories: [
      category('food', 'living'),
      category('rent', 'living'),
      category('old', 'living', { hidden: true }),
    ],
  },
  {
    id: 'income',
    name: 'Income',
    is_income: true,
    hidden: false,
    categories: [category('salary', 'income')],
  },
];

const payees: Payee[] = [
  { id: 'shop', name: 'Shop', transfer_acct: null },
  { id: 'to-checking', name: 'Checking', transfer_acct: 'checking' },
  { id: 'to-savings', name: 'Savings', transfer_acct: 'savings' },
  { id: 'to-mortgage', name: 'Mortgage', transfer_acct: 'mortgage' },
].map(payee => ({ ...payee, favorite: false, learn_categories: true }));

type TestTransaction = Pick<Transaction, 'date' | 'amount'> &
  Partial<Transaction>;

/** Transactions in Checking, oldest first, read on 2026-12-26. */
export function reportData(
  transactions: TestTransaction[],
  changes: Partial<ReportData> = {},
): ReportData {
  return {
    today: '2026-12-26',
    firstDayOfWeek: 0,
    transactions: transactions.map((transaction, index) => ({
      id: `transaction-${index}`,
      account: 'checking',
      payee: 'shop',
      category: transaction.amount > 0 ? 'salary' : 'food',
      notes: null,
      cleared: true,
      reconciled: false,
      imported_id: null,
      imported_payee: null,
      transfer_id: null,
      schedule: null,
      starting_balance_flag: false,
      sort_order: index,
      is_parent: false,
      is_child: false,
      parent_id: null,
      subtransactions: [],
      error: null,
      ...transaction,
    })),
    accounts,
    categoryGroups,
    payees,
    tags: [],
    context: createConditionContext('filter', {
      accounts,
      accountGroups: [],
      payees,
      categoryGroups,
    }),
    ...changes,
  };
}

/** Both halves of a transfer out of Checking. */
export function transfer(
  target: 'savings' | 'mortgage',
  amount: number,
  date: string,
  arrival = date,
): TestTransaction[] {
  const [out, into] = [`out-${date}`, `in-${date}`];
  return [
    {
      id: out,
      date,
      amount: -amount,
      payee: `to-${target}`,
      category: null,
      transfer_id: into,
    },
    {
      id: into,
      date: arrival,
      amount,
      account: target,
      payee: 'to-checking',
      category: null,
      transfer_id: out,
    },
  ];
}
