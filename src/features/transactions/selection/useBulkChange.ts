import { useTranslation } from 'react-i18next';

import { useTransactionNames } from '../shared/useTransactionNames';

import { bulkUpdate, type BulkValue, canChange } from './bulkChange';

import {
  type Transaction,
  useMoney,
  usePending,
  useTransactionActions,
} from '@/data';
import { useDayText, useUndoToast } from '@/features/shared';

/** Gives several transactions the same value, as one change. */
export function useBulkChange() {
  const { t } = useTranslation();
  const { format } = useMoney();
  const dayText = useDayText();
  const names = useTransactionNames();
  const { batchUpdateTransactions } = useTransactionActions();
  const showUndoToast = useUndoToast();

  const textOf = (change: BulkValue): string => {
    switch (change.field) {
      case 'date':
        return dayText(change.value ?? '');
      case 'account':
        return names.accountOf(change.value)?.name ?? '';
      case 'payee':
        return names.payeeOf(change.value)?.name ?? t('No payee');
      case 'category':
        return names.categoryOf(change.value)?.name ?? t('No category');
      case 'notes':
        return t('new notes');
      default:
        return format(Math.abs(change.value ?? 0));
    }
  };

  const fitting = (transactions: readonly Transaction[], change: BulkValue) =>
    transactions.filter(row => canChange(row, change.field, names));

  const { run, isPending } = usePending(
    async (transactions: readonly Transaction[], change: BulkValue) => {
      const changed = fitting(transactions, change);
      await batchUpdateTransactions({
        updated: changed.map(row => ({
          id: row.id,
          ...bulkUpdate(row, change),
        })),
      });
      const left = transactions.length - changed.length;
      const done = t('{{count}} transactions have {{value}}.', {
        count: changed.length,
        value: textOf(change),
        defaultValue_one: '{{count}} transaction has {{value}}.',
      });
      const leftOver = t('{{count}} left as they were.', {
        count: left,
        defaultValue_one: '{{count}} left as it was.',
      });
      showUndoToast(left > 0 ? `${done} ${leftOver}` : done);
    },
  );
  return { fitting, run, isPending };
}
