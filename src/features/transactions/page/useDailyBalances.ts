import { useMemo } from 'react';

import { type AccountView, accountsInView } from './accountView';

import {
  type ForecastPayment,
  useAccounts,
  useBalanceForecast,
  useDates,
  useTransactions,
} from '@/data';
import { sumBy } from '@/lib/collections';
import { addDays, daysFrom } from '@/lib/dates';

export type DailyBalance = {
  date: string;
  balance: number;
  /** Still to come. */
  isExpected: boolean;
  /** What the schedules pay on that day. */
  payments: ForecastPayment[];
};

type DaysOptions = { before: number; after: number };

/** The balance at the end of each day around today, as far as the schedules can tell. */
export function useDailyBalances(
  view: AccountView,
  { before, after }: DaysOptions,
): DailyBalance[] {
  const { today } = useDates();
  const { data: accounts } = useAccounts();
  const { accountId, scope } = view;
  const ids = useMemo(
    () =>
      accountsInView({ id: view.id, accountId, scope }, accounts ?? []).map(
        ({ id }) => id,
      ),
    [view.id, accountId, scope, accounts],
  );
  // Nothing more comes to an account that is closed.
  const isClosed =
    accounts?.find(({ id }) => id === accountId)?.closed ?? false;
  const { data: forecast } = useBalanceForecast({
    accounts: ids,
    monthsFromToday: 1,
  });
  const { data: found } = useTransactions({ accountId, scope });

  return useMemo(() => {
    if (!forecast || !found) return [];
    const byDay = sumBy(
      found.transactions,
      ({ date }) => date,
      ({ amount }) => amount,
    );
    const firstDay = addDays(today, -before);
    let balance = 0;
    for (const [date, amount] of byDay) if (date < firstDay) balance += amount;
    const past = daysFrom(firstDay, today).map((date): DailyBalance => {
      balance += byDay.get(date) ?? 0;
      return { date, balance, isExpected: false, payments: [] };
    });
    const ahead = forecast.points
      .filter(() => !isClosed)
      .filter(({ date }) => date > today)
      .slice(0, after)
      .map(point => ({ ...point, isExpected: true }));
    return [...past, ...ahead];
  }, [forecast, found, today, before, after, isClosed]);
}
