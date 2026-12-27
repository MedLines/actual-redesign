import type { Reconcile } from '../reconcile/useReconcile';

import type { AccountView } from './accountView';
import type { AccountTransactions } from './useAccountTransactions';
import type { ListState } from './useListState';

import type { Account } from '@/data';

/** What the wide page and the one for a phone both show. */
export type AccountPageProps = {
  title: string;
  view: AccountView;
  /** Missing when the page shows several accounts. */
  account: Account | undefined;
  list: ListState;
  found: AccountTransactions;
  reconcile: Reconcile;
  /** The transaction that the address asks for. */
  currentId: string | null;
};
