import { useMemo } from 'react';

import {
  type TransactionScope,
  type UpcomingTransaction,
  useAccountBalances,
  useAccounts,
  useSchedules,
  useUpcoming,
} from '@/data';

export type UpcomingRow = UpcomingTransaction & {
  category: string | null;
  /** The balance of its account after it, when that is one account. */
  balance?: number;
};

export type UpcomingRows = {
  /** Missed and due today: they ask for something now. */
  waiting: UpcomingRow[];
  /** Everything after today. */
  later: UpcomingRow[];
};

type UpcomingRowsOptions = {
  accountId?: string;
  scope?: TransactionScope;
};

const nothing: UpcomingRows = { waiting: [], later: [] };

/** What the schedules will still bring to these accounts, oldest first. */
export function useUpcomingRows({
  accountId,
  scope = 'all',
}: UpcomingRowsOptions): UpcomingRows {
  const { data: upcoming } = useUpcoming({ accountId });
  const { data: schedules } = useSchedules();
  const { data: accounts } = useAccounts();
  const { data: balances } = useAccountBalances();

  return useMemo(() => {
    if (scope === 'closed' || scope === 'uncategorized') return nothing;
    const categories = new Map(
      schedules?.map(({ id, category }) => [id, category]),
    );
    const isInScope = (id: string | null) =>
      scope === 'all' ||
      accounts?.find(account => account.id === id)?.offbudget ===
        (scope === 'off-budget');

    let balance = balances?.get(accountId ?? '')?.balance ?? 0;
    const rows = (upcoming ?? [])
      .filter(({ account }) => accountId !== undefined || isInScope(account))
      .toSorted((a, b) => a.date.localeCompare(b.date))
      .map(row => {
        balance += row.amount;
        return {
          ...row,
          category: categories.get(row.schedule) ?? null,
          ...(accountId === undefined ? {} : { balance }),
        };
      });
    return {
      waiting: rows.filter(({ status }) => status !== 'upcoming'),
      later: rows.filter(({ status }) => status === 'upcoming'),
    };
  }, [upcoming, schedules, accounts, balances, accountId, scope]);
}
