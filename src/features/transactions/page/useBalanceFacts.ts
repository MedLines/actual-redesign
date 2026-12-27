import { useTranslation } from 'react-i18next';

import { useTransactionNames } from '../shared/useTransactionNames';

import { type AccountView, accountsInView } from './accountView';

import {
  type Account,
  useAccountBalances,
  useAccounts,
  useDates,
  useTransactions,
} from '@/data';
import type { Fact } from '@/design-system';
import { sum } from '@/lib/money';
import { monthOf } from '@/lib/months';

/** What the accounts of a page hold, and what went in and out this month. */
export function useBalanceFacts(view: AccountView) {
  const { t } = useTranslation();
  const { today } = useDates();
  const { data: accounts } = useAccounts();
  const { data: balances } = useAccountBalances();
  const { payeeOf } = useTransactionNames();
  const month = monthOf(today);
  const { data: inMonth } = useTransactions({
    accountId: view.accountId,
    scope: view.scope,
    start: `${month}-01`,
    end: `${month}-31`,
  });
  if (!accounts || !balances) return null;

  const shown = accountsInView(view, accounts);
  const shownIds = new Set(shown.map(({ id }) => id));
  const total = (
    kind: 'balance' | 'cleared' | 'uncleared',
    among: readonly Account[] = shown,
  ) => sum(among.map(({ id }) => balances.get(id)?.[kind] ?? 0));

  // Money that moves between the accounts shown neither comes in nor goes out.
  const moved = (inMonth?.transactions ?? [])
    .flatMap(row => (row.is_parent ? row.subtransactions : [row]))
    .filter(({ payee }) => !shownIds.has(payeeOf(payee)?.transfer_acct ?? ''))
    .map(({ amount }) => amount);

  const sides: Fact[] = [
    {
      id: 'on',
      label: t('On budget'),
      value: total(
        'balance',
        shown.filter(({ offbudget }) => !offbudget),
      ),
    },
    {
      id: 'off',
      label: t('Off budget'),
      value: total(
        'balance',
        shown.filter(({ offbudget }) => offbudget),
      ),
    },
  ];
  const facts: Fact[] = [
    ...(view.accountId === undefined && view.scope === 'all' ? sides : []),
    { id: 'cleared', label: t('Cleared'), value: total('cleared') },
    { id: 'uncleared', label: t('Uncleared'), value: total('uncleared') },
    {
      id: 'in',
      label: t('In this month'),
      value: sum(moved.filter(amount => amount > 0)),
    },
    {
      id: 'out',
      label: t('Out this month'),
      value: Math.abs(sum(moved.filter(amount => amount < 0))),
    },
  ];
  return {
    balance: total('balance'),
    cleared: total('cleared'),
    uncleared: total('uncleared'),
    facts,
  };
}
