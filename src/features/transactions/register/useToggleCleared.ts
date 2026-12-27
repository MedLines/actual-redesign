import { useCallback } from 'react';

import type { MayChange } from '../shared/useReconciledQuestion';

import { type Transaction, useTransactionActions } from '@/data';

/** Marks a transaction as cleared or not. A reconciled one is unlocked first. */
export function useToggleCleared(mayChange: MayChange) {
  const { updateTransaction } = useTransactionActions();
  return useCallback(
    async (transaction: Transaction) => {
      const { id, reconciled, cleared } = transaction;
      if (!reconciled) {
        await updateTransaction(id, { cleared: !cleared });
      } else if (await mayChange([transaction], 'unlock')) {
        await updateTransaction(id, { reconciled: false });
      }
    },
    [updateTransaction, mayChange],
  );
}
