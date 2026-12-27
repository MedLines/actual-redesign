import type { Account, TransactionScope } from '@/data';
import type { AccountScope } from '@/navigation';

/** What the page in the address shows: one account, or several together. */
export type AccountView = {
  /** Its name in the preferences, the same as in Actual. */
  id: string;
  accountId?: string;
  scope: TransactionScope;
};

const scopes: Record<AccountScope | 'all', TransactionScope> = {
  all: 'all',
  onbudget: 'on-budget',
  offbudget: 'off-budget',
  closed: 'closed',
  uncategorized: 'uncategorized',
};

const isScope = (id: string): id is keyof typeof scopes => id in scopes;

export function accountViewOf(id: string): AccountView {
  if (!isScope(id)) return { id, accountId: id, scope: 'all' };
  return { id: id === 'all' ? 'all-accounts' : id, scope: scopes[id] };
}

/** The accounts whose transactions the page shows. */
export function accountsInView(
  { accountId, scope }: AccountView,
  accounts: readonly Account[],
): Account[] {
  return accounts.filter(account => {
    if (accountId !== undefined) return account.id === accountId;
    if (scope === 'all') return true;
    if (scope === 'closed') return account.closed;
    return !account.closed && account.offbudget === (scope === 'off-budget');
  });
}
