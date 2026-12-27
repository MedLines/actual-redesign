import { useMemo } from 'react';

import { useDates, useTransactions } from '@/data';
import { groupBy } from '@/lib/collections';
import { addDays } from '@/lib/dates';

const COLUMNS = 10;
const DAYS_APART = 3;

/** How each account's balance went over the past month, one value every three days. */
export function useRecentBalances(): ReadonlyMap<string, number[]> {
  const { today } = useDates();
  const { data } = useTransactions();
  return useMemo(() => {
    const days = Array.from({ length: COLUMNS }, (_, index) =>
      addDays(today, -DAYS_APART * (COLUMNS - 1 - index)),
    );
    const byAccount = groupBy(data?.transactions ?? [], row => row.account);
    return new Map(
      [...byAccount].map(([accountId, rows]) => {
        const values = days.map(() => 0);
        for (const { date, amount } of rows) {
          const first = days.findIndex(day => date <= day);
          if (first >= 0) values[first] = (values[first] ?? 0) + amount;
        }
        let balance = 0;
        return [accountId, values.map(change => (balance += change))] as const;
      }),
    );
  }, [data, today]);
}
