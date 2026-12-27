import { matchesConditions } from '../../conditions/matchesConditions';
import type { RecurConfig, Rule } from '../../types';
import { createId } from '../collections';
import type { BudgetDocument, StoredSchedule } from '../document';
import { conditionContext } from '../lookups';
import { conditionsForSchedule } from '../schedules/scheduleRule';
import { PayeeNames } from '../transactions/payeeNames';

type SeedSchedule = {
  payee: string;
  category?: string;
  amount: number;
  nextDate: string;
  name?: string;
  isApproximate?: boolean;
  postsItself?: boolean;
  everyMonths?: number;
  notes?: string;
};

const schedules: SeedSchedule[] = [
  {
    payee: 'Residents permit',
    category: 'parking',
    amount: -800,
    nextDate: '2026-12-23',
  },
  {
    payee: 'Smile Dental',
    category: 'health',
    amount: -1400,
    nextDate: '2026-12-26',
    everyMonths: 3,
  },
  {
    payee: 'Northern Water',
    category: 'water',
    amount: -3800,
    nextDate: '2026-12-28',
    isApproximate: true,
  },
  {
    name: 'Rent',
    payee: 'Harbour Lettings',
    category: 'rent',
    amount: -124000,
    nextDate: '2027-01-01',
    postsItself: true,
  },
  {
    payee: 'City Transit',
    category: 'bus-pass',
    amount: -4900,
    nextDate: '2027-01-01',
  },
  {
    payee: 'Brightwell',
    category: 'salary',
    amount: 324000,
    nextDate: '2027-01-01',
  },
  {
    payee: 'Savings',
    amount: -35000,
    nextDate: '2027-01-02',
    notes: 'Monthly saving',
  },
  {
    payee: 'Fibreway',
    category: 'internet',
    amount: -4500,
    nextDate: '2027-01-04',
    postsItself: true,
  },
  {
    payee: 'Lebara',
    category: 'phone',
    amount: -2800,
    nextDate: '2027-01-05',
    postsItself: true,
  },
  {
    payee: 'Northern Grid',
    category: 'electricity',
    amount: -7100,
    nextDate: '2027-01-09',
    isApproximate: true,
  },
];

function toStored(
  seed: SeedSchedule,
  payee: string | null,
): { schedule: StoredSchedule; rule: Rule } {
  const { category, amount, nextDate, notes, everyMonths = 1 } = seed;
  const id = createId();
  const date: RecurConfig = {
    frequency: 'monthly',
    interval: everyMonths,
    start: nextDate,
  };
  const rule: Rule = {
    id: createId(),
    stage: null,
    conditionsOp: 'and',
    conditions: conditionsForSchedule({
      payee,
      account: 'checking',
      amount,
      amountOp: seed.isApproximate ? 'isapprox' : 'is',
      date,
      dateOp: 'isapprox',
    }),
    actions: [
      { op: 'link-schedule', value: id },
      ...(category
        ? [{ op: 'set', field: 'category', value: category } as const]
        : []),
      ...(notes ? [{ op: 'set', field: 'notes', value: notes } as const] : []),
    ],
  };
  const schedule: StoredSchedule = {
    id,
    name: seed.name ?? null,
    rule: rule.id,
    next_date: nextDate,
    completed: false,
    posts_transaction: seed.postsItself ?? false,
    custom_upcoming_length: null,
  };
  return { schedule, rule };
}

/** Adds the schedules and links the past payments that belong to them. */
export function withHomeSchedules(document: BudgetDocument): BudgetDocument {
  const payees = new PayeeNames(document);
  const names = payees.addUsed(
    document,
    schedules.map(({ payee }) => payees.idFor(payee)),
  );
  const added = schedules.map(seed => toStored(seed, payees.idFor(seed.payee)));
  const context = conditionContext(names, 'rule');
  const links = new Map<string, string>();
  for (const { rule, schedule } of added) {
    // The dates before the first one are not in the recurrence.
    const conditions = rule.conditions.filter(({ field }) => field !== 'date');
    for (const transaction of names.transactions) {
      const { id, transfer_id: otherHalf } = transaction;
      if (!matchesConditions(transaction, { ...rule, conditions }, context)) {
        continue;
      }
      links.set(id, schedule.id);
      if (otherHalf) links.set(otherHalf, schedule.id);
    }
  }
  return {
    ...names,
    rules: [...names.rules, ...added.map(({ rule }) => rule)],
    schedules: added.map(({ schedule }) => schedule),
    transactions: names.transactions.map(transaction => ({
      ...transaction,
      schedule: links.get(transaction.id) ?? null,
    })),
  };
}
