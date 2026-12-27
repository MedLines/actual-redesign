import {
  type ExpectedPayment,
  expectedPayments,
} from '../schedules/expectedPayments';
import {
  type ScheduleWithStatus,
  type UpcomingTransaction,
  upcomingTransactions,
  withStatus,
} from '../schedules/upcoming';
import type { DiscoveredSchedule, RecurConfig } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';
import {
  payeesRead,
  preferencesRead,
  schedulesRead,
  transactionsRead,
} from './reads';

export const schedulesWithStatusRead: SourceQuery<ScheduleWithStatus[]> = {
  key: ['schedules-with-status'],
  kinds: [
    ...schedulesRead.kinds,
    ...transactionsRead.kinds,
    ...preferencesRead.kinds,
  ],
  read: async (source, reads) => {
    const preferences = await reads.get(preferencesRead);
    return withStatus(
      await reads.get(schedulesRead),
      await reads.get(transactionsRead),
      source.today(),
      preferences.upcomingScheduledTransactionLength,
    );
  },
};

/** Every schedule with its status: paid, due, upcoming, missed and so on. */
export function useSchedules() {
  return useSourceQuery(schedulesWithStatusRead);
}

export type UpcomingOptions = {
  accountId?: string;
  /** How far to look, like the preference. The budget's own unless set. */
  length?: string;
};

/** The payments that are expected but not in the account yet, newest first. */
export function useUpcoming({ accountId, length }: UpcomingOptions = {}) {
  return useSourceQuery<UpcomingTransaction[]>({
    key: ['upcoming', accountId, length],
    kinds: schedulesWithStatusRead.kinds,
    read: async (source, reads) => {
      const preferences = await reads.get(preferencesRead);
      const upcoming = upcomingTransactions(
        await reads.get(schedulesWithStatusRead),
        source.today(),
        length ?? preferences.upcomingScheduledTransactionLength,
      );
      return accountId
        ? upcoming.filter(({ account }) => account === accountId)
        : upcoming;
    },
  });
}

/**
 * Every date that a schedule still has to pay, up to a day and oldest first,
 * with what is left in its account after it.
 */
export function useExpectedPayments({ until }: { until: string }) {
  return useSourceQuery<ExpectedPayment[]>({
    key: ['expected-payments', until],
    kinds: [...schedulesWithStatusRead.kinds, ...payeesRead.kinds],
    read: async (source, reads) => {
      const payees = await reads.get(payeesRead);
      const transferAccounts = new Map(
        payees.map(({ id, transfer_acct }) => [id, transfer_acct]),
      );
      return expectedPayments({
        schedules: await reads.get(schedulesWithStatusRead),
        transactions: await reads.get(transactionsRead),
        transferAccountOf: payee => transferAccounts.get(payee ?? '') ?? null,
        today: source.today(),
        until,
      });
    },
  });
}

/** The next dates of a recurrence, to show while it is being set up. */
export function useScheduleDates(
  date: string | RecurConfig,
  count = 4,
  start?: string,
) {
  return useSourceQuery<string[]>({
    key: ['schedule-dates', date, count, start],
    kinds: [],
    read: source => source.getScheduleDates(date, { count, start }),
  });
}

/** Payments in the past that repeat and have no schedule yet. It goes through the whole history, so only ask when it shows. */
export function useDiscoveredSchedules({ enabled }: { enabled: boolean }) {
  return useSourceQuery<DiscoveredSchedule[]>(
    {
      key: ['discovered-schedules'],
      kinds: ['transactions', 'schedules', 'rules', 'accounts'],
      read: source => source.discoverSchedules(),
    },
    { enabled },
  );
}
