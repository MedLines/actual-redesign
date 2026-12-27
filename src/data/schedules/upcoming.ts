import type { Schedule, ScheduleStatus, Transaction } from '../types';

import { datesBetween } from './recurrence';
import {
  DEFAULT_UPCOMING_LENGTH,
  paymentWindowStart,
  scheduledAmount,
  scheduleStatus,
  upcomingDays,
} from './status';

import { addDays } from '@/lib/dates';

export type ScheduleWithStatus = Schedule & { status: ScheduleStatus };

/** A payment that is expected but not in the account yet. */
export type UpcomingTransaction = {
  /** Unique for the schedule and the date. */
  id: string;
  schedule: string;
  status: Extract<ScheduleStatus, 'due' | 'upcoming' | 'missed'>;
  date: string;
  account: string | null;
  payee: string | null;
  amount: number;
};

type SchedulePayment = Pick<Transaction, 'schedule' | 'date'>;

/** Whether a linked transaction already covers the next date. */
export function isSchedulePaid(
  schedule: Schedule,
  payments: readonly SchedulePayment[],
): boolean {
  const start = paymentWindowStart(schedule, schedule.next_date);
  return payments.some(
    payment => payment.schedule === schedule.id && payment.date >= start,
  );
}

export function withStatus(
  schedules: readonly Schedule[],
  payments: readonly SchedulePayment[],
  today: string,
  upcomingLength: string = DEFAULT_UPCOMING_LENGTH,
): ScheduleWithStatus[] {
  return schedules.map(schedule => ({
    ...schedule,
    status: scheduleStatus(
      schedule,
      isSchedulePaid(schedule, payments),
      today,
      upcomingLength,
    ),
  }));
}

/**
 * The payments expected within the upcoming length, newest first like a list of
 * transactions. Follows computeSchedulePreviewTransactions in Actual's
 * packages/loot-core/src/shared/schedules.ts.
 */
export function upcomingTransactions(
  schedules: readonly ScheduleWithStatus[],
  today: string,
  upcomingLength: string = DEFAULT_UPCOMING_LENGTH,
): UpcomingTransaction[] {
  return schedules
    .flatMap(schedule => upcomingForSchedule(schedule, today, upcomingLength))
    .sort((a, b) => b.date.localeCompare(a.date) || a.amount - b.amount);
}

/** The dates up to `last` that are not paid yet, the overdue one included. */
export function unpaidDates(
  { status, date, next_date: nextDate }: ScheduleWithStatus,
  last: string,
): string[] {
  if (status === 'completed') return [];
  const dates = new Set([nextDate, ...datesBetween(date, nextDate, last)]);
  if (status === 'paid') dates.delete(nextDate);
  return [...dates];
}

function upcomingForSchedule(
  schedule: ScheduleWithStatus,
  today: string,
  upcomingLength: string,
): UpcomingTransaction[] {
  const { status, next_date: nextDate } = schedule;
  if (status === 'completed' || status === 'scheduled') return [];

  const length = schedule.custom_upcoming_length ?? upcomingLength;
  const last = addDays(today, upcomingDays(length, today));
  return unpaidDates(schedule, last).map(date => ({
    id: `preview/${schedule.id}/${date}`,
    schedule: schedule.id,
    status: date === nextDate && status !== 'paid' ? status : 'upcoming',
    date,
    account: schedule.account,
    payee: schedule.payee,
    amount: scheduledAmount(schedule.amount),
  }));
}
