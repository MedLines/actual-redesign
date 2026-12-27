import { useCallback } from 'react';

import {
  type TransactionDefaults,
  writeTransactionDefaults,
} from './transactionDialogItem';

import { useDialog } from '@/navigation';

/** Opens the dialog for a new transaction, with what is known filled in. */
export function useAddTransaction(): (defaults?: TransactionDefaults) => void {
  const { open } = useDialog('transaction');
  return useCallback(
    (defaults = {}) => open(writeTransactionDefaults(defaults)),
    [open],
  );
}
