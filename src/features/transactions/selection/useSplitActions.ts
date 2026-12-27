import { useTranslation } from 'react-i18next';

import type { MayChange } from '../shared/useReconciledQuestion';

import { type Transaction, useTransactionActions } from '@/data';
import { useUndoToast } from '@/features/shared';

const idsOf = (transactions: readonly Transaction[]) =>
  transactions.map(({ id }) => id);

/** Joins transactions into one split, and takes a split apart again. */
export function useSplitActions(mayChange: MayChange) {
  const { t } = useTranslation();
  const { makeSplitTransaction, unsplitTransactions } = useTransactionActions();
  const showUndoToast = useUndoToast();

  const makeSplit = async (transactions: readonly Transaction[]) => {
    if (!(await mayChange(transactions, 'change'))) return;
    await makeSplitTransaction(idsOf(transactions));
    showUndoToast(
      t('{{count}} transactions are now one split', {
        count: transactions.length,
      }),
    );
  };

  const unsplit = async (transactions: readonly Transaction[]) => {
    if (!(await mayChange(transactions, 'change'))) return;
    const parts = await unsplitTransactions(idsOf(transactions));
    showUndoToast(
      t('Split into {{count}} transactions', {
        count: parts.length,
        defaultValue_one: 'Split into {{count}} transaction',
      }),
    );
  };
  return { makeSplit, unsplit };
}
