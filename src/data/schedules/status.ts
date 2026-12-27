import type { NumberRange, Schedule, ScheduleStatus } from '../types';

import { datesBetween, isRecurring } from './recurrence';

import { addDays, daysBetween } from '@/lib/dates';
import { addMonths, monthEnd, monthOf, monthStart } from '@/lib/months';

export const DEFAULT_UPCOMING_LENGTH = '7';

/** How many days an upcoming length reaches past `today`. */
export function upcomingDays(length: string, today: string): number {
  const month = monthOf(today);
  if (length === 'currentMonth') return daysBetween(today, monthEnd(month));
  if (length === 'oneMonth') return monthsAhead(month, 1);

  const [amount = '', unit] = length.split('-');
  const count = Math.max(1, Number.parseInt(amount, 10) || 0);
  switch (unit) {
    case 'week':
      return count * 7;
    case 'month':
      return monthsAhead(month, count) + 1;
    case 'year':
      return monthsAhead(month, count * 12) + 1;
    default:
      return count;
  }
}

function monthsAhead(month: string, count: number): number {
  return daysBetween(monthStart(month), monthStart(addMonths(month, count)));
}

/**
 * The first day a payment counts for the next date. A payment up to two days
 * early counts, unless the date is exact, the schedule posts by itself, or the
 * date before is that close. From getScheduleOccurrenceMatchStartDate in
 * Actual's packages/loot-core/src/shared/schedules.ts.
 */
export function paymentWindowStart(
  schedule: Pick<Schedule, 'date' | 'dateOp' | 'posts_transaction'>,
  occurrence: string,
): string {
  if (schedule.dateOp === 'is' || schedule.posts_transaction) return occurrence;
  const earliest = addDays(occurrence, -2);
  if (!isRecurring(schedule.date)) return earliest;
  const before = datesBetween(
    schedule.date,
    earliest,
    addDays(occurrence, -1),
  ).at(-1);
  return before ? addDays(before, 1) : earliest;
}

export function scheduleStatus(
  schedule: Pick<
    Schedule,
    'next_date' | 'completed' | 'custom_upcoming_length'
  >,
  isPaid: boolean,
  today: string,
  upcomingLength: string = DEFAULT_UPCOMING_LENGTH,
): ScheduleStatus {
  if (schedule.completed) return 'completed';
  if (isPaid) return 'paid';
  if (schedule.next_date === today) return 'due';
  if (schedule.next_date < today) return 'missed';
  const length = schedule.custom_upcoming_length ?? upcomingLength;
  const last = addDays(today, upcomingDays(length, today));
  return schedule.next_date <= last ? 'upcoming' : 'scheduled';
}

/** The amount a schedule is expected to have, the middle of a range. */
export function scheduledAmount(amount: number | NumberRange): number {
  return typeof amount === 'number'
    ? amount
    : Math.round((amount.num1 + amount.num2) / 2);
}
