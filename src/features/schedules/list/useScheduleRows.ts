import { useMemo } from 'react';

import { useRepeatText } from '../shared/useRepeatText';

import type { ScheduleRowData } from './scheduleRows';

import {
  type ExpectedPayment,
  type Schedule,
  type ScheduleWithStatus,
  useAccounts,
  useDates,
  useExpectedPayments,
  usePayees,
  useSchedules,
} from '@/data';
import { addMonths, monthEnd, monthOf } from '@/lib/months';

function amountOf({ amount }: Schedule): number {
  return typeof amount === 'number'
    ? amount
    : Math.round((amount.num1 + amount.num2) / 2);
}

function firstBySchedule(payments: readonly ExpectedPayment[]) {
  const first = new Map<string, ExpectedPayment>();
  for (const payment of payments) {
    if (!first.has(payment.schedule)) first.set(payment.schedule, payment);
  }
  return first;
}

function lastDayNeeded(
  schedules: readonly ScheduleWithStatus[] | undefined,
  soon: string,
): string {
  const open = schedules?.filter(({ completed }) => !completed) ?? [];
  const last = open.reduce(
    (latest, { next_date }) => (next_date > latest ? next_date : latest),
    soon,
  );
  // A date that is paid already moves on to the one after it.
  return monthEnd(addMonths(monthOf(last), 1));
}

/** Every schedule with its next date, and every payment expected soon. */
export function useScheduleRows() {
  const { today } = useDates();
  const repeatText = useRepeatText();
  const schedules = useSchedules();
  const payees = usePayees();
  const accounts = useAccounts();
  const soon = monthEnd(addMonths(monthOf(today), 1));
  const expected = useExpectedPayments({
    until: lastDayNeeded(schedules.data, soon),
  });

  const rows = useMemo(() => {
    if (!schedules.data || !payees.data || !accounts.data || !expected.data) {
      return undefined;
    }
    const payeeById = new Map(payees.data.map(payee => [payee.id, payee]));
    const accountNames = new Map(
      accounts.data.map(({ id, name }) => [id, name]),
    );
    const next = firstBySchedule(expected.data);
    return schedules.data.map((schedule): ScheduleRowData => {
      const payee = payeeById.get(schedule.payee ?? '');
      const payment = next.get(schedule.id);
      const payeeName = payee?.name ?? '';
      return {
        id: schedule.id,
        schedule,
        name: schedule.name ?? payeeName,
        payeeName: schedule.name && payee ? payeeName : null,
        accountName: accountNames.get(schedule.account ?? '') ?? '',
        repeats: repeatText(schedule.date),
        date: payment?.date ?? schedule.next_date,
        status: payment?.status ?? schedule.status,
        amount: amountOf(schedule),
        category: schedule.category,
        transferAccount: payee?.transfer_acct ?? null,
        balanceAfter: payment?.balanceAfter ?? null,
      };
    });
  }, [schedules.data, payees.data, accounts.data, expected.data, repeatText]);

  return {
    rows,
    /** Every date from now to the end of next month, oldest first. */
    expectedSoon: expected.data?.filter(({ date }) => date <= soon),
    soon,
    isError: schedules.isError || expected.isError,
    retry: () => {
      void schedules.refetch();
      void expected.refetch();
    },
  };
}
