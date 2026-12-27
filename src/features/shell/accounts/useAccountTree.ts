import { useMemo } from 'react';

import { buildAccountTree } from './accountTree';

import { useAccountBalances, useAccountGroups, useAccounts } from '@/data';

export function useAccountTree() {
  const { data: accounts } = useAccounts();
  const { data: groups } = useAccountGroups();
  const { data: balances } = useAccountBalances();
  const tree = useMemo(
    () =>
      accounts && groups && balances
        ? buildAccountTree({ accounts, groups, balances })
        : null,
    [accounts, groups, balances],
  );
  return {
    /** `null` while it loads. */
    tree,
    accounts: accounts ?? [],
    groups: groups ?? [],
    balanceOf: (accountId: string) => balances?.get(accountId)?.balance ?? 0,
  };
}
