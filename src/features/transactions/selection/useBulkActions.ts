import { useTranslation } from 'react-i18next';

import type { MayChange } from '../shared/useReconciledQuestion';

import { useSplitActions } from './useSplitActions';
import { areCleared, mergePair, transferPair } from './whatFits';

import {
  type Transaction,
  type TransactionUpdate,
  useMoney,
  useTransactionActions,
} from '@/data';
import { toast } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { useDialog } from '@/navigation';

type Transactions = readonly Transaction[];

type BulkActionsOptions = {
  mayChange: MayChange;
  /** After something that leaves nothing to select. */
  onDone: () => void;
};

/** Everything that can be done with picked transactions at once. */
export function useBulkActions({ mayChange, onDone }: BulkActionsOptions) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const actions = useTransactionActions();
  const { batchUpdateTransactions } = actions;
  const splitActions = useSplitActions(mayChange);
  const showUndoToast = useUndoToast();
  const schedule = useDialog('schedule');
  const rule = useDialog('rule');

  const idsOf = (transactions: Transactions) =>
    transactions.map(({ id }) => id);
  const fromIds = (transactions: Transactions) =>
    `from:${idsOf(transactions).join(',')}`;
  const count = (transactions: Transactions) =>
    t('{{count}} transactions', {
      count: transactions.length,
      defaultValue_one: '{{count}} transaction',
    });

  const updateAll = (transactions: Transactions, fields: TransactionUpdate) =>
    batchUpdateTransactions({
      updated: transactions.map(({ id }) => ({ id, ...fields })),
    });

  return {
    ...splitActions,
    toggleCleared: async (transactions: Transactions) => {
      const cleared = !areCleared(transactions);
      const open = transactions.filter(({ reconciled }) => !reconciled);
      await updateAll(open, { cleared });
      showUndoToast(
        cleared
          ? t('{{transactions}} marked cleared', { transactions: count(open) })
          : t('{{transactions}} marked uncleared', {
              transactions: count(open),
            }),
      );
    },
    remove: async (transactions: Transactions) => {
      if (!(await mayChange(transactions, 'delete'))) return;
      await batchUpdateTransactions({ deleted: idsOf(transactions) });
      onDone();
      showUndoToast(
        t('{{transactions}} deleted', { transactions: count(transactions) }),
      );
    },
    duplicate: async (transactions: Transactions) => {
      await actions.duplicateTransactions(idsOf(transactions));
      onDone();
      showUndoToast(
        t('{{transactions}} copied', { transactions: count(transactions) }),
      );
    },
    makeTransfer: async (transactions: Transactions) => {
      const pair = transferPair(transactions);
      if (!pair || !(await mayChange(transactions, 'change'))) return;
      await actions.linkAsTransfer(pair);
      onDone();
      showUndoToast(
        t('{{amount}} is now a transfer', {
          amount: format(Math.abs(transactions[0]?.amount ?? 0)),
        }),
      );
    },
    merge: async (transactions: Transactions) => {
      const pair = mergePair(transactions);
      if (!pair || !(await mayChange(transactions, 'change'))) return;
      await actions.mergeTransactions(pair);
      onDone();
      showUndoToast(t('Two transactions are now one'));
    },
    runRules: async (transactions: Transactions) => {
      if (!(await mayChange(transactions, 'change'))) return;
      const changed = await actions.applyRules(idsOf(transactions));
      if (changed.length === 0) {
        toast({ text: t('Your rules change nothing here') });
        return;
      }
      showUndoToast(
        t('{{count}} transactions changed by your rules', {
          count: changed.length,
          defaultValue_one: '{{count}} transaction changed by your rules',
        }),
      );
    },
    unlinkSchedule: async (transactions: Transactions) => {
      await updateAll(transactions, { schedule: null });
      showUndoToast(
        t('{{transactions}} unlinked', { transactions: count(transactions) }),
      );
    },
    openSchedule: (transactions: Transactions) => {
      const [first] = transactions;
      schedule.open(first?.schedule ?? fromIds(transactions));
    },
    createRule: (transactions: Transactions) =>
      rule.open(fromIds(transactions)),
  };
}

export type BulkActions = ReturnType<typeof useBulkActions>;
