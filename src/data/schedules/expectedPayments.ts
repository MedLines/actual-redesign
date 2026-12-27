import type { ScheduleStatus, Transaction } from '../types';

import { scheduledAmount } from './status';
import { type ScheduleWithStatus, unpaidDates } from './upcoming';

import { sum } from '@/lib/money';

/** A date of a schedule that is not paid yet. */
export type ExpectedPayment = {
  /** Unique for the schedule and the date. */
  id: string;
  schedule: string;
  status: Exclude<ScheduleStatus, 'completed' | 'paid'>;
  date: string;
  account: string | null;
  payee: string | null;
  /** The account the money goes to when it is a transfer. */
  transferAccount: string | null;
  amount: number;
  /**
   * What the account holds once this and everything expected before it is paid.
   * `null` without an account.
   */
  balanceAfter: number | null;
};

type ExpectedPaymentsInput = {
  schedules: readonly ScheduleWithStatus[];
  transactions: readonly Pick<Transaction, 'account' | 'date' | 'amount'>[];
  transferAccountOf: (payeeId: string | null) => string | null;
  today: string;
  /** The last day, included. */
  until: string;
};

type UnpaidDate = Omit<ExpectedPayment, 'balanceAfter'>;

/** Oldest first, and within a day what comes in before what goes out. */
export function expectedPayments({
  schedules,
  transactions,
  transferAccountOf,
  today,
  until,
}: ExpectedPaymentsInput): ExpectedPayment[] {
  const unpaid = schedules
    .flatMap((schedule): UnpaidDate[] => {
      const { id, status, account, payee, next_date: nextDate } = schedule;
      if (status === 'completed') return [];
      return unpaidDates(schedule, until)
        .filter(date => date <= until)
        .map(date => ({
          id: `expected/${id}/${date}`,
          schedule: id,
          status: date === nextDate && status !== 'paid' ? status : 'scheduled',
          date,
          account,
          payee,
          transferAccount: transferAccountOf(payee),
          amount: scheduledAmount(schedule.amount),
        }));
    })
    .sort((a, b) => a.date.localeCompare(b.date) || b.amount - a.amount);

  const balances = new Map<string, number>();
  const add = (account: string | null, amount: number) => {
    if (account) balances.set(account, (balances.get(account) ?? 0) + amount);
  };
  for (const { account, date, amount } of transactions) {
    if (date <= today) add(account, amount);
  }
  const enteredAhead = transactions.filter(({ date }) => date > today);
  return unpaid.map(payment => {
    const { account, transferAccount, amount, date } = payment;
    add(account, amount);
    add(transferAccount, -amount);
    if (!account) return { ...payment, balanceAfter: null };
    const entered = enteredAhead.filter(
      transaction =>
        transaction.account === account && transaction.date <= date,
    );
    const balanceAfter =
      (balances.get(account) ?? 0) + sum(entered.map(row => row.amount));
    return { ...payment, balanceAfter };
  });
}
