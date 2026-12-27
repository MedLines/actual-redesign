import { datesFrom, type ScheduleDates, toRecurrence } from './scheduleDates';

import type {
  NewSchedule,
  NumberRange,
  Schedule,
  ScheduleAmountOp,
  Transaction,
} from '@/data';

/** What the form holds while it is filled in. */
export type ScheduleForm = ScheduleDates & {
  isDeposit: boolean;
  /** Whole cents above zero. The lowest of a range. */
  amount: number | null;
  /** The highest of a range. */
  amountTo: number | null;
  amountOp: ScheduleAmountOp;
  payee: string | null;
  account: string | null;
  category: string | null;
  name: string;
  posts: boolean;
  upcomingLength: string | null;
};

export function newScheduleForm(
  tomorrow: string,
  account: string | null,
): ScheduleForm {
  return {
    ...datesFrom({ frequency: 'monthly', start: tomorrow }),
    isDeposit: false,
    amount: null,
    amountTo: null,
    amountOp: 'is',
    payee: null,
    account,
    category: null,
    name: '',
    posts: false,
    upcomingLength: null,
  };
}

/** A schedule that goes on from a payment that was made. */
export function formFromTransaction(
  transaction: Transaction,
  nextDate: string,
): ScheduleForm {
  const { account, amount, payee, category, date } = transaction;
  return {
    ...newScheduleForm(nextDate, account),
    ...datesFrom({ frequency: 'monthly', start: date }, nextDate),
    isDeposit: amount > 0,
    amount: Math.abs(amount),
    payee,
    category,
  };
}

export function formFromSchedule(schedule: Schedule): ScheduleForm {
  const { amount } = schedule;
  const ends =
    typeof amount === 'number' ? [amount] : [amount.num1, amount.num2];
  const [lowest = 0, highest = null] = ends.map(Math.abs).sort((a, b) => a - b);
  return {
    ...datesFrom(schedule.date, schedule.next_date),
    isDeposit: (ends[0] ?? 0) > 0,
    amount: lowest,
    amountTo: highest,
    amountOp: schedule.amountOp,
    payee: schedule.payee,
    account: schedule.account,
    category: schedule.category,
    name: schedule.name ?? '',
    posts: schedule.posts_transaction,
    upcomingLength: schedule.custom_upcoming_length,
  };
}

export function signedAmount({
  isDeposit,
  amount,
  amountTo,
  amountOp,
}: ScheduleForm): number | NumberRange {
  const sign = isDeposit ? 1 : -1;
  const first = sign * (amount ?? 0);
  if (amountOp !== 'isbetween') return first;
  const second = sign * (amountTo ?? 0);
  return { num1: Math.min(first, second), num2: Math.max(first, second) };
}

/** The schedule to save, or `null` while the dates do not work out. */
export function toSchedule(
  form: ScheduleForm,
  isTransfer: boolean,
): NewSchedule | null {
  const date = toRecurrence(form);
  if (!date) return null;
  return {
    date,
    amount: signedAmount(form),
    amountOp: form.amountOp,
    payee: form.payee,
    account: form.account,
    category: isTransfer ? null : form.category,
    name: form.name.trim() || null,
    posts_transaction: form.posts,
    custom_upcoming_length: form.upcomingLength,
  };
}
