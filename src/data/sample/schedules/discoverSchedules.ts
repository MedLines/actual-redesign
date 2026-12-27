import { approximateThreshold } from '../../conditions/matchesValue';
import { datesBetween, firstDates } from '../../schedules/recurrence';
import type { DiscoveredSchedule, RecurConfig } from '../../types';
import { createId } from '../collections';
import type { BudgetDocument, StoredTransaction } from '../document';

import { conditionsForSchedule } from './scheduleRule';

import { groupBy } from '@/lib/collections';
import { addDays, addMonthsToDay, daysBetween, weekdayOf } from '@/lib/dates';

const TIMES_TO_COUNT = 3;
const DAYS_AROUND = 2;

type Finding = {
  rank: number;
  isExactDate: boolean;
  isExactAmount: boolean;
  transaction: StoredTransaction;
  date: RecurConfig;
};

type Pattern = {
  /** The first day to try, seen from the latest transaction. */
  from: (latest: string) => string;
  daysToTry: number;
  configFor: (start: string) => RecurConfig | null;
};

const weekdayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

function everyOtherWeek(first: number): Pattern['configFor'] {
  return start => {
    const type = weekdayNames[weekdayOf(start)] ?? 'SU';
    return {
      frequency: 'monthly',
      start,
      patterns: [
        { type, value: first },
        { type, value: first + 2 },
      ],
    };
  };
}

const lastDayOfMonth: Pattern['configFor'] = start => ({
  frequency: 'monthly',
  start,
  patterns: [{ type: 'day', value: -1 }],
});

const patterns: Pattern[] = [
  {
    from: latest => addDays(latest, -28),
    daysToTry: 14,
    configFor: start => ({ frequency: 'weekly', start }),
  },
  {
    from: latest => addDays(latest, -49),
    daysToTry: 14,
    configFor: start => ({ frequency: 'weekly', interval: 2, start }),
  },
  {
    from: latest => addMonthsToDay(latest, -4),
    daysToTry: 62,
    // Later days do not exist in every month. The last day has its own pattern.
    configFor: start =>
      Number(start.slice(8)) > 28 ? null : { frequency: 'monthly', start },
  },
  {
    from: latest => addMonthsToDay(latest, -3),
    daysToTry: 1,
    configFor: lastDayOfMonth,
  },
  {
    from: latest => addMonthsToDay(latest, -4),
    daysToTry: 1,
    configFor: lastDayOfMonth,
  },
  {
    from: latest => addDays(latest, -56),
    daysToTry: 14,
    configFor: everyOtherWeek(1),
  },
  {
    from: latest => addMonthsToDay(latest, -4),
    daysToTry: 14,
    configFor: everyOtherWeek(2),
  },
];

/** 1 on the day itself, less for every day beside it. */
function closeness(day: string, otherDay: string): number {
  return 1 / (Math.abs(daysBetween(day, otherDay)) + 1);
}

function findRepeats(
  config: RecurConfig,
  transactions: readonly StoredTransaction[],
): Finding[] {
  const dates = firstDates(config, config.start, TIMES_TO_COUNT);
  const latestDate = dates.at(-1);
  if (dates.length < TIMES_TO_COUNT || !latestDate) return [];
  const near = (date: string) => {
    const first = addDays(date, -DAYS_AROUND);
    const last = addDays(date, DAYS_AROUND);
    return transactions.filter(({ date: day }) => day >= first && day <= last);
  };
  return near(latestDate).flatMap(latest => {
    const threshold = approximateThreshold(latest.amount);
    const earlier = dates.slice(0, -1).map(date => ({
      date,
      match: near(date).find(
        ({ amount, payee }) =>
          payee === latest.payee &&
          Math.abs(amount - latest.amount) <= threshold,
      ),
    }));
    let rank = closeness(latestDate, latest.date);
    let isExactAmount = true;
    for (const { date, match } of earlier) {
      if (!match) return [];
      rank += closeness(date, match.date);
      isExactAmount &&= match.amount === latest.amount;
    }
    const isExactDate = rank === dates.length;
    return [
      { rank, isExactDate, isExactAmount, transaction: latest, date: config },
    ];
  });
}

function stepBack(config: RecurConfig): string {
  const { frequency, interval = 1, start } = config;
  return frequency === 'weekly'
    ? addDays(start, -7 * interval)
    : addMonthsToDay(start, -interval);
}

/** Starts the recurrence at the first payment instead of a recent one. */
function fromFirstPayment(
  { date, transaction }: Finding,
  transactions: readonly StoredTransaction[],
): RecurConfig {
  const threshold = approximateThreshold(transaction.amount);
  let config = date;
  for (;;) {
    const earlier = { ...config, start: stepBack(config) };
    const [first] = datesBetween(
      earlier,
      earlier.start,
      addDays(config.start, -1),
    );
    const wasPaid =
      first !== undefined &&
      transactions.some(
        ({ payee, amount, date: day }) =>
          payee === transaction.payee &&
          Math.abs(amount - transaction.amount) <= threshold &&
          Math.abs(daysBetween(day, first)) <= DAYS_AROUND,
      );
    if (!wasPaid) return config;
    config = earlier;
  }
}

/**
 * Looks for payments to the same payee that repeat weekly, every two weeks or
 * monthly, with the same amount or nearly. Follows Actual's
 * packages/loot-core/src/server/schedules/find-schedules.ts.
 */
export function discoverSchedules(
  document: BudgetDocument,
): DiscoveredSchedule[] {
  const transferPayees = new Set(
    document.payees
      .filter(({ transfer_acct }) => transfer_acct !== null)
      .map(({ id }) => id),
  );
  const candidates = document.transactions.filter(
    ({ schedule, is_child, payee }) =>
      !schedule && !is_child && payee && !transferPayees.has(payee),
  );
  const byAccount = groupBy(candidates, ({ account }) => account);

  const findings = document.accounts
    .filter(({ closed }) => !closed)
    .flatMap(({ id }) => {
      const transactions = byAccount.get(id) ?? [];
      const latest = transactions.reduce(
        (day, { date }) => (date > day ? date : day),
        '',
      );
      if (latest === '') return [];
      return patterns.flatMap(({ from, daysToTry, configFor }) =>
        Array.from({ length: daysToTry }, (_, offset) =>
          configFor(addDays(from(latest), offset)),
        ).flatMap(config => (config ? findRepeats(config, transactions) : [])),
      );
    });

  const byPayee = groupBy(findings, ({ transaction }) => transaction.payee);
  return [...byPayee.values()].flatMap(options => {
    const [best] = options.toSorted((a, b) => b.rank - a.rank);
    if (!best?.transaction.payee) return [];
    const { account, payee, amount } = best.transaction;
    const date = fromFirstPayment(best, byAccount.get(account) ?? []);
    return [
      {
        id: createId(),
        account,
        payee,
        amount,
        date,
        conditions: conditionsForSchedule({
          account,
          payee,
          amount,
          amountOp: best.isExactAmount ? 'is' : 'isapprox',
          date,
          dateOp: best.isExactDate ? 'is' : 'isapprox',
        }),
      },
    ];
  });
}
