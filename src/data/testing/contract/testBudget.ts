import type { BudgetSource } from '../../BudgetSource';
import type {
  BudgetMonth,
  EnvelopeBudgetMonth,
  ExpenseCategoryMonth,
  NewTransaction,
  TrackingBudgetMonth,
  Transaction,
} from '../../types';

import { addMonths, monthOf } from '@/lib/months';

/** Opens a budget without accounts or transactions, and with nothing to undo. */
export type OpenEmptyBudget = () => Promise<BudgetSource>;

export type TestBudget = {
  source: BudgetSource;
  today: string;
  month: string;
  lastMonth: string;
  /** Two accounts on budget and one off it, all empty. */
  checking: string;
  savings: string;
  mortgage: string;
  food: string;
  rent: string;
  salary: string;
};

export async function setUpBudget(open: OpenEmptyBudget): Promise<TestBudget> {
  const source = await open();
  const today = source.today();
  const month = monthOf(today);
  const groups = await source.getCategoryGroups();
  const income = groups.find(({ is_income }) => is_income);
  const usual = await source.createCategoryGroup({ name: 'Test expenses' });
  return {
    source,
    today,
    month,
    lastMonth: addMonths(month, -1),
    checking: await source.createAccount({ name: 'Checking' }),
    savings: await source.createAccount({ name: 'Savings' }),
    mortgage: await source.createAccount({ name: 'Mortgage', offbudget: true }),
    food: await source.createCategory({ name: 'Test food', group_id: usual }),
    rent: await source.createCategory({ name: 'Test rent', group_id: usual }),
    salary: await source.createCategory({
      name: 'Test salary',
      group_id: income?.id ?? '',
    }),
  };
}

/** Adds one transaction and returns its id. */
export async function add(
  source: BudgetSource,
  account: string,
  transaction: NewTransaction,
): Promise<string> {
  const [id = ''] = await source.addTransactions(account, [transaction]);
  return id;
}

export async function find(
  source: BudgetSource,
  id: string,
): Promise<Transaction> {
  const transactions = await source.getTransactions();
  const found = transactions
    .flatMap(transaction => [transaction, ...transaction.subtransactions])
    .find(transaction => transaction.id === id);
  if (!found) throw new Error(`There is no transaction ${id}`);
  return found;
}

export async function transferPayee(
  source: BudgetSource,
  account: string,
): Promise<string> {
  const payees = await source.getPayees();
  return (
    payees.find(({ transfer_acct }) => transfer_acct === account)?.id ?? ''
  );
}

export async function envelopeMonth(
  source: BudgetSource,
  month: string,
): Promise<EnvelopeBudgetMonth> {
  const read = await source.getBudgetMonth(month);
  if (read.type !== 'envelope') throw new Error('Not an envelope budget');
  return read;
}

export async function trackingMonth(
  source: BudgetSource,
  month: string,
): Promise<TrackingBudgetMonth> {
  const read = await source.getBudgetMonth(month);
  if (read.type !== 'tracking') throw new Error('Not a tracking budget');
  return read;
}

export function expenseIn(
  { categoryGroups }: BudgetMonth,
  id: string,
): ExpenseCategoryMonth {
  const found = categoryGroups
    .flatMap(group => (group.is_income ? [] : group.categories))
    .find(category => category.id === id);
  if (!found) throw new Error(`There is no category ${id}`);
  return found;
}

export async function balanceOf(
  source: BudgetSource,
  month: string,
  category: string,
): Promise<number> {
  return expenseIn(await source.getBudgetMonth(month), category).balance;
}
