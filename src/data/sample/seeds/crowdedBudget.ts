import { createId } from '../collections';
import { type BudgetDocument, emptyDocument } from '../document';
import { defaultDashboard } from '../reports/defaultDashboard';
import { conditionsForSchedule } from '../schedules/scheduleRule';
import { PayeeNames } from '../transactions/payeeNames';

import {
  idFromName,
  type SeedGroup,
  type SeedTransaction,
  withAccounts,
  withCategories,
  withTransactions,
} from './documentBuilder';

const MAIN_ACCOUNT = 'Shared account with a very long name';
const LONG_PAYEE = 'Compagnie Générale de Distribution';
const MONTHS = ['2026-10', '2026-11', '2026-12'];
/** More was budgeted in December than there is. */
const TO_BUDGET = -125000;
const MAIN_BALANCE_START = 1280;

const groupSizes: [name: string, size: number][] = [
  ['Home', 8],
  ['Everything to do with the children', 9],
  ['Work', 5],
  ['Transport and travel', 7],
  ['Health', 4],
  ['Long term savings and investments', 7],
];
const names = [
  'Mortgage and building insurance',
  'Donaudampfschifffahrtsgesellschaft',
  'Kids',
  'School lunches for Abdelrahman and Mariam',
  'Vet',
  'إيجار المكتب',
  'Subscriptions I keep forgetting to cancel',
  'Gym',
];
const amounts = [32000, 7550, 118000, 1200, 64000, 4800, 26000, 91000];
/** How much of its budget each category spends in December. */
const shares = [0.4, 1, 0.82, 1.3, 0, 0.97, 0.15, 0.6];

type CrowdedCategory = {
  name: string;
  group: string;
  budgeted: number;
  share: number;
  isLongTerm: boolean;
};

function pick<Item>(items: readonly Item[], index: number, fallback: Item) {
  return items[index % items.length] ?? fallback;
}

const categories = groupSizes.flatMap(([group, size], groupIndex) =>
  Array.from({ length: size }, (_, index): CrowdedCategory => {
    const position = groupIndex * 7 + index;
    const suffix = groupIndex > 0 ? ` ${groupIndex + 1}` : '';
    const repeats = index === 8 ? ' again' : '';
    return {
      name: pick(names, position, '') + suffix + repeats,
      group,
      budgeted:
        index === 0
          ? Math.round(1245000 / (groupIndex + 1))
          : pick(amounts, position, 0),
      share: pick(shares, position + groupIndex, 0),
      isLongTerm: groupIndex === groupSizes.length - 1,
    };
  }),
);

function spentIn(month: string, { budgeted, share }: CrowdedCategory): number {
  if (month === '2026-10') return Math.round(budgeted * 0.9);
  if (month === '2026-11') return Math.round(budgeted * 0.95);
  return Math.round(budgeted * share);
}

function payments(month: string): SeedTransaction[] {
  const parts: [day: string, payee: string, share: number][] = [
    ['02', LONG_PAYEE, 0.4],
    ['11', 'Shop', 0.35],
    ['20', 'BP', 0.25],
  ];
  return parts.flatMap(([day, payee, part]) =>
    categories.flatMap(category => {
      const spent = spentIn(month, category);
      const others = Math.round(spent * 0.4) + Math.round(spent * 0.35);
      const amount = payee === 'BP' ? spent - others : Math.round(spent * part);
      return amount === 0
        ? []
        : [
            {
              date: `${month}-${day}`,
              account: MAIN_ACCOUNT,
              payee,
              category: category.name,
              amount: -amount,
              status: month === '2026-12' ? 'cleared' : 'reconciled',
            },
          ];
    }),
  );
}

function transactions(): SeedTransaction[] {
  const budgeted = categories.reduce((sum, item) => sum + item.budgeted, 0);
  const starting = (account: string, amount: number, category?: string) => ({
    date: '2026-09-30',
    account,
    payee: 'Starting Balance',
    amount,
    category,
    status: 'reconciled',
  });
  const income = (month: string, amount: number) => ({
    date: `${month}-01`,
    account: MAIN_ACCOUNT,
    payee: 'Employer',
    category: 'Salary',
    amount,
    status: 'reconciled',
  });
  return [
    starting(MAIN_ACCOUNT, MAIN_BALANCE_START, 'Starting Balances'),
    starting('HSBC', -MAIN_BALANCE_START, 'Starting Balances'),
    starting('Mortgage', -31250000),
    ...MONTHS.flatMap(month => [
      income(month, budgeted + (month === '2026-12' ? TO_BUDGET : 0)),
      ...payments(month),
    ]),
  ];
}

function groups(): SeedGroup[] {
  return [
    ...groupSizes.map(([group]) => ({
      name: group,
      categories: categories
        .filter(category => category.group === group)
        .map(({ name, budgeted, isLongTerm }) =>
          isLongTerm ? { name, goal: { amount: budgeted * 20 } } : name,
        ),
    })),
    {
      name: 'Income',
      is_income: true,
      categories: ['Salary', 'Starting Balances'],
    },
  ];
}

function withMortgageSchedule(document: BudgetDocument): BudgetDocument {
  const payee = new PayeeNames(document).idFor(LONG_PAYEE);
  const schedule = {
    id: createId(),
    rule: createId(),
    next_date: '2026-12-29',
  };
  return {
    ...document,
    rules: [
      {
        id: schedule.rule,
        stage: null,
        conditionsOp: 'and',
        conditions: conditionsForSchedule({
          payee,
          account: idFromName(MAIN_ACCOUNT),
          amount: -1245000,
          amountOp: 'is',
          date: { frequency: 'monthly', start: schedule.next_date },
          dateOp: 'isapprox',
        }),
        actions: [{ op: 'link-schedule', value: schedule.id }],
      },
    ],
    schedules: [
      {
        ...schedule,
        name: null,
        completed: false,
        posts_transaction: false,
        custom_upcoming_length: null,
      },
    ],
  };
}

/** Long names, huge amounts, another script: everything that breaks a layout. */
export function crowdedBudget(today: string): BudgetDocument {
  const row = Object.fromEntries(
    categories.map(({ name, budgeted: amount }) => [
      idFromName(name),
      { amount, carryover: false },
    ]),
  );
  const page = { id: 'main', name: 'Main' };
  const start = withAccounts(
    withCategories(
      {
        ...emptyDocument,
        envelopeBudgets: Object.fromEntries(MONTHS.map(month => [month, row])),
        dashboardPages: [page],
        dashboardWidgets: defaultDashboard(page.id, today).map(widget => ({
          ...widget,
          id: createId(),
        })),
        preferences: { defaultCurrencyCode: 'USD' },
      },
      groups(),
    ),
    [
      { name: MAIN_ACCOUNT },
      { name: 'HSBC' },
      { name: 'Mortgage', offbudget: true },
    ],
  );
  return withMortgageSchedule(withTransactions(start, transactions()));
}
