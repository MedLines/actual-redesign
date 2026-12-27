import { useMemo } from 'react';

import type { AccountView } from './accountView';
import type { ListState } from './useListState';

import { type TransactionQuery, usePreferences, useTransactions } from '@/data';
import { sum } from '@/lib/money';

/** The transactions of the page after everything it is narrowed down to. */
export function useAccountTransactions(view: AccountView, list: ListState) {
  const { data: preferences } = usePreferences();
  const { filters, search, period, sort, onlyIds } = list;
  const query: TransactionQuery = {
    accountId: view.accountId,
    scope: view.scope,
    search,
    start: period?.start ?? undefined,
    end: period?.end ?? undefined,
    sort,
    ...filters,
  };
  const { data, error, refetch } = useTransactions(query);
  const hidesReconciled =
    preferences?.[`hide-reconciled-${view.id}`] === 'true';

  const { transactions, total } = useMemo(() => {
    const found = data?.transactions ?? [];
    if (!onlyIds && !hidesReconciled) {
      return { transactions: found, total: data?.total ?? 0 };
    }
    const shown = found.filter(
      ({ id, reconciled }) =>
        (!onlyIds || onlyIds.has(id)) && !(hidesReconciled && reconciled),
    );
    return {
      transactions: shown,
      total: sum(shown.map(({ amount }) => amount)),
    };
  }, [data, onlyIds, hidesReconciled]);

  return {
    query,
    transactions,
    total,
    hidesReconciled,
    isLoading: data === undefined && !error,
    error,
    refetch,
  };
}

export type AccountTransactions = ReturnType<typeof useAccountTransactions>;
