import { useMemo } from 'react';

import type { ScheduleRowData } from './scheduleRows';

import { useTransactions } from '@/data';
import { monthEnd, monthStart } from '@/lib/months';

export type PaidPayment = {
  /** The id of the transaction. */
  id: string;
  row: ScheduleRowData;
  account: string;
  date: string;
  amount: number;
  category: string | null;
  transferAccount: string | null;
};

/** What schedules paid in a month, the latest first. */
export function usePaidPayments(
  month: string,
  rows: readonly ScheduleRowData[] | undefined,
): PaidPayment[] {
  const { data } = useTransactions({
    start: monthStart(month),
    end: monthEnd(month),
  });
  return useMemo(() => {
    const byId = new Map(rows?.map(row => [row.id, row]));
    return (data?.transactions ?? []).flatMap(transaction => {
      const row = byId.get(transaction.schedule ?? '');
      const { id, account, date, amount, category } = transaction;
      // The other half of a transfer belongs to the schedule as well.
      if (!row || account !== (row.schedule.account ?? account)) return [];
      return [
        {
          id,
          row,
          account,
          date,
          amount,
          category: category ?? row.category,
          transferAccount: row.transferAccount,
        },
      ];
    });
  }, [data, rows]);
}
