import type { Tag } from '../../types';
import { type BudgetDocument, emptyDocument } from '../document';
import { PayeeNames } from '../transactions/payeeNames';

import {
  idFromName,
  readBudgetsCsv,
  readTransactionsCsv,
  type SeedAccount,
  type SeedGroup,
  withAccounts,
  withCategories,
  withTransactions,
} from './documentBuilder';
import budgetsCsv from './homeBudgets.csv?raw';
import { withHomeReports } from './homeReports';
import { withHomeRules } from './homeRules';
import { withHomeSchedules } from './homeSchedules';
import transactionsCsv from './homeTransactions.csv?raw';

const groups: SeedGroup[] = [
  {
    name: 'Food',
    categories: ['Groceries', 'Eating out', 'Coffee', 'Lunch at work'],
  },
  { name: 'Home', categories: ['Rent', 'Electricity', 'Water', 'Internet'] },
  {
    name: 'Getting around',
    categories: ['Fuel', 'Bus pass', 'Parking', 'Car repairs'],
  },
  { name: 'Life', categories: ['Clothes', 'Health', 'Phone', 'Gifts'] },
  {
    name: 'Saving up',
    categories: [
      { name: 'Emergency fund', goal: { amount: 300000 } },
      { name: 'Summer trip', goal: { amount: 120000 } },
      { name: 'New laptop', goal: { amount: 140000 } },
      { name: 'New sofa', goal: { amount: 75000 } },
    ],
  },
  {
    name: 'Income',
    is_income: true,
    categories: ['Salary', 'Side work', 'Starting Balances'],
  },
];

const timestamp = (time: string) => String(new Date(time).getTime());
const last_reconciled = timestamp('2026-11-30T20:15');
const everyDay = { id: 'every-day', name: 'Every day' };

const accounts: SeedAccount[] = [
  {
    name: 'Checking',
    account_group_id: everyDay.id,
    last_reconciled,
    account_sync_source: 'goCardless',
    account_id: 'nordhaven-current',
    bankName: 'Nordhaven Bank',
    mask: '4471',
    balance_current: 221436,
    last_sync: timestamp('2026-12-26T07:40'),
    bank_sync_status: 'ok',
  },
  { name: 'Savings', last_reconciled },
  {
    name: 'Credit card',
    account_group_id: everyDay.id,
    last_reconciled,
    account_sync_source: 'simpleFin',
    account_id: 'cobalt-credit',
    bankName: 'Cobalt Card',
    mask: '1909',
    balance_current: -41280,
    last_sync: timestamp('2026-12-14T07:40'),
    bank_sync_status: 'attention-required',
  },
  { name: 'Pension', offbudget: true, last_reconciled },
  { name: 'Car loan', offbudget: true, last_reconciled },
];

const favorites = new Set(['Lidl', 'Kiosk 9']);
const unusedPayees = ['Corner bakery', 'Old gym'];

function tag(name: string, description?: string, color?: string): Tag {
  return {
    id: `tag-${name}`,
    tag: name,
    description: description ?? null,
    color: color ?? null,
    hidden: false,
  };
}

const tags = [
  tag('work', 'Claimed back every quarter', '#38bdf8'),
  tag('tax', 'For the tax return', '#f59e0b'),
  tag('treat', 'Not needed, but nice', '#ec4899'),
  tag('roadtrip', 'Summer with the car', '#14b8a6'),
  tag('wedding', 'Samira and Jonas, May'),
  tag('weekly'),
  tag('christmas'),
];

function withPayees(document: BudgetDocument): BudgetDocument {
  const names = new PayeeNames(document);
  const added = names.addUsed(
    document,
    unusedPayees.map(name => names.idFor(name)),
  );
  return {
    ...added,
    payees: added.payees.map(payee => ({
      ...payee,
      favorite: favorites.has(payee.name),
    })),
  };
}

/** A year of an ordinary household, read on 26 December 2026. */
export function homeBudget(): BudgetDocument {
  const start = withAccounts(
    withCategories(
      {
        ...emptyDocument,
        accountGroups: [everyDay],
        tags,
        envelopeBudgets: readBudgetsCsv(budgetsCsv),
        dashboardPages: [{ id: 'my-cards', name: 'My cards' }],
        notes: {
          'budget-2026-12':
            'The office dinner put Eating out over. Less in January.',
          [idFromName('Clothes')]: 'Winter coat, once every few years',
          [idFromName('Rent')]:
            'A little extra each month, to get one month ahead',
        },
        preferences: {
          budgetType: 'envelope',
          defaultCurrencyCode: 'USD',
          numberFormat: 'comma-dot',
          dateFormat: 'MM/dd/yyyy',
          firstDayOfWeekIdx: '0',
          upcomingScheduledTransactionLength: '7',
          'bank-sync-interval': '1440',
        },
      },
      groups,
    ),
    accounts,
  );
  const used = withPayees(
    withTransactions(start, readTransactionsCsv(transactionsCsv)),
  );
  return withHomeReports(withHomeSchedules(withHomeRules(used)));
}
