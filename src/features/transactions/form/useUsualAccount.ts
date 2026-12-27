import { useLocation } from 'react-router';

import { useAccounts } from '@/data';
import { paths } from '@/navigation';

/** Where a new transaction goes at first: the account on screen, or else the first one on budget. */
export function useUsualAccount(): string | null {
  const { pathname } = useLocation();
  const { data: accounts } = useAccounts();
  const open = accounts?.filter(({ closed }) => !closed) ?? [];
  const usual =
    open.find(({ id }) => pathname === paths.account(id)) ??
    open.find(({ offbudget }) => !offbudget) ??
    open[0];
  return usual?.id ?? null;
}
