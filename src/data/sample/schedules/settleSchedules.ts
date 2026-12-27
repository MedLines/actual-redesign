import {
  isRecurring,
  nextDateAfter,
  nextDateFrom,
} from '../../schedules/recurrence';
import { scheduledAmount, scheduleStatus } from '../../schedules/status';
import { isSchedulePaid } from '../../schedules/upcoming';
import type { Schedule } from '../../types';
import { findById, updateById } from '../collections';
import type { BudgetDocument, StoredSchedule } from '../document';
import { addTransactions } from '../transactions/addTransactions';

import { readSchedule } from './scheduleRule';

function withSchedule(
  document: BudgetDocument,
  id: string,
  fields: Partial<StoredSchedule>,
): BudgetDocument {
  return {
    ...document,
    schedules: updateById(document.schedules, id, fields),
  };
}

/** Moves a schedule past its next date. It stays when that was the last. */
export function skipNextDate(
  document: BudgetDocument,
  schedule: Schedule,
): BudgetDocument {
  const next = nextDateAfter(schedule.date, schedule.next_date);
  return next
    ? withSchedule(document, schedule.id, { next_date: next })
    : document;
}

/** Moves a schedule past its next date, or completes it after the last. */
function finishNextDate(
  document: BudgetDocument,
  schedule: Schedule,
): BudgetDocument {
  return nextDateAfter(schedule.date, schedule.next_date)
    ? skipNextDate(document, schedule)
    : withSchedule(document, schedule.id, { completed: true });
}

/**
 * Adds the transaction of a schedule. One that is posted early pays the next
 * date, so the schedule moves on. Follows postTransactionForSchedule in Actual's
 * packages/loot-core/src/server/schedules/app.ts.
 */
export function postSchedule(
  document: BudgetDocument,
  schedule: Schedule,
  today: string,
  date: string = schedule.next_date,
): BudgetDocument {
  if (!schedule.account) return document;
  const posted = addTransactions(document, schedule.account, [
    {
      date,
      payee: schedule.payee,
      amount: scheduledAmount(schedule.amount),
      schedule: schedule.id,
      cleared: false,
    },
  ]).document;
  return schedule.next_date > today ? finishNextDate(posted, schedule) : posted;
}

/** Posts the next date or moves past it. The same document when it can stay. */
function settleNextDate(
  document: BudgetDocument,
  id: string,
  today: string,
): BudgetDocument {
  const schedule = readSchedule(document, findById(document.schedules, id));
  const isPaid = isSchedulePaid(schedule, document.transactions);
  const status = scheduleStatus(schedule, isPaid, today);

  if (status === 'paid') {
    if (schedule.next_date >= today) return document;
    if (!isRecurring(schedule.date)) return finishNextDate(document, schedule);
    // One that posts by itself goes date by date, so that none is missed.
    if (schedule.posts_transaction) return skipNextDate(document, schedule);
    const next = nextDateFrom(schedule.date, today);
    return next && next !== schedule.next_date
      ? withSchedule(document, id, { next_date: next })
      : document;
  }
  const postsNow =
    schedule.posts_transaction &&
    schedule.account !== null &&
    (status === 'due' || status === 'missed');
  if (!postsNow) return document;
  const posted = postSchedule(document, schedule, today);
  // A rule can date the payment back or delete it. The date is done all the same.
  return isSchedulePaid(schedule, posted.transactions)
    ? posted
    : finishNextDate(posted, schedule);
}

function settleSchedule(
  document: BudgetDocument,
  id: string,
  today: string,
): BudgetDocument {
  let settled = document;
  let next = settleNextDate(settled, id, today);
  while (next !== settled) {
    settled = next;
    next = settleNextDate(settled, id, today);
  }
  return settled;
}

/**
 * Moves paid schedules to their next date and posts the ones that are due and
 * post by themselves. Schedules of closed accounts stay as they are. Follows
 * advanceSchedulesService in Actual's
 * packages/loot-core/src/server/schedules/app.ts.
 */
export function settleSchedules(
  document: BudgetDocument,
  today: string,
): BudgetDocument {
  const closed = new Set(
    document.accounts.filter(account => account.closed).map(({ id }) => id),
  );
  return document.schedules.reduce((settled, stored) => {
    if (stored.completed) return settled;
    const { account } = readSchedule(settled, stored);
    return account && closed.has(account)
      ? settled
      : settleSchedule(settled, stored.id, today);
  }, document);
}
