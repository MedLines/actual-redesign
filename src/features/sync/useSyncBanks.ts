import { useTranslation } from 'react-i18next';

import {
  useIsMutating,
  useMutation,
  useMutationState,
} from '@tanstack/react-query';

import { useBankActions } from '@/data';
import { toast } from '@/design-system';

const SYNC = ['bank-sync'];

/** Gets what is new from the bank of one account, or of every linked one. */
export function useSyncBanks() {
  const { t } = useTranslation();
  const { runBankSync } = useBankActions();
  const { mutateAsync } = useMutation({
    mutationKey: SYNC,
    mutationFn: (accountId?: string) => runBankSync({ accountId }),
  });
  const isSyncing = useIsMutating({ mutationKey: SYNC }) > 0;
  const running = useMutationState({
    filters: { mutationKey: SYNC, status: 'pending' },
    select: ({ state }) => state.variables,
  });

  const syncBanks = async (accountId?: string) => {
    const { newTransactions, errors } = await mutateAsync(accountId);
    const [error] = errors;
    if (error) {
      toast({ kind: 'problem', text: error.message });
      return;
    }
    toast({
      text:
        newTransactions.length === 0
          ? t('Nothing new at the bank')
          : t('{{count}} new transactions', {
              count: newTransactions.length,
              defaultValue_one: '{{count}} new transaction',
            }),
    });
  };
  return {
    syncBanks,
    isSyncing,
    /** Whether this account is part of a sync that runs now. */
    isSyncingAccount: (accountId: string) =>
      running.some(wanted => wanted === undefined || wanted === accountId),
  };
}
