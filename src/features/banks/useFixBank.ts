import type { BankProblem } from './useBankProblem';

import type { Account } from '@/data';
import { useSyncBanks } from '@/features/sync';
import { useDialog } from '@/navigation';

/** Does what helps against a problem with the bank of an account. */
export function useFixBank(): (
  account: Account,
  fix: BankProblem['fix'],
) => void {
  const { syncBanks } = useSyncBanks();
  const link = useDialog('link-bank');
  const keys = useDialog('provider-keys');
  return ({ id, account_sync_source }, fix) => {
    switch (fix) {
      case 'sync':
        void syncBanks(id);
        break;
      case 'sign-in':
      case 'link':
        link.open(id);
        break;
      case 'keys':
        if (account_sync_source) keys.open(account_sync_source);
        break;
    }
  };
}
