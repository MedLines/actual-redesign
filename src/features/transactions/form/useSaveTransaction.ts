import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useTransactionNames } from '../shared/useTransactionNames';

import {
  toNewTransaction,
  toTransactionUpdate,
  type TransactionDraft,
} from './transactionDraft';
import { useLeftText } from './useLeftText';

import {
  type Transaction,
  useBatch,
  useMoney,
  usePreferences,
  useTransactionActions,
  useTransactions,
} from '@/data';
import { useUndoToast } from '@/features/shared';

type SaveOptions = {
  /** For a transfer: gives the other side the same date. */
  movesOtherSide?: boolean;
  /** Saved together with it, so one Undo takes both back. */
  andThen?: () => Promise<void>;
};

/** Adds a transaction, or changes `before`, and says so with an Undo. */
export function useSaveTransaction() {
  const { t } = useTranslation();
  const { format } = useMoney();
  const { data: preferences } = usePreferences();
  const { payeeOf, accountOf } = useTransactionNames();
  const { addTransactions, updateTransaction } = useTransactionActions();
  const { batchBudgetUpdates } = useBatch();
  const { data } = useTransactions();
  const showUndoToast = useUndoToast();
  const leftText = useLeftText();
  const learnCategories = preferences?.['learn-categories'] !== 'false';
  const movesByDefault = preferences?.['sync-transfer-date'] === 'true';

  const add = useCallback(
    async (draft: TransactionDraft) => {
      if (draft.accountId === null) return;
      await addTransactions(draft.accountId, [toNewTransaction(draft)], {
        learnCategories,
        // They already ran while it was typed.
        runRules: false,
      });
      const amount = format(draft.amount ?? 0);
      const payee = payeeOf(draft.payeeId)?.name;
      const account = accountOf(draft.accountId)?.name;
      const text =
        payee === undefined
          ? t('{{amount}} is added to {{account}}', { amount, account })
          : draft.direction === 'payment'
            ? t('{{amount}} to {{payee}} is added', { amount, payee })
            : t('{{amount}} from {{payee}} is added', { amount, payee });
      const left = leftText(draft);
      showUndoToast(left === null ? text : `${text}. ${left}`);
    },
    [
      t,
      format,
      learnCategories,
      payeeOf,
      accountOf,
      addTransactions,
      showUndoToast,
      leftText,
    ],
  );

  const change = useCallback(
    async (
      draft: TransactionDraft,
      before: Transaction,
      { movesOtherSide = movesByDefault, andThen }: SaveOptions = {},
    ) => {
      const { transfer_id: otherId } = before;
      const otherSide = data?.transactions
        .flatMap(row => [row, ...row.subtransactions])
        .find(({ id }) => id === otherId);
      const isMoved = draft.date !== before.date;
      await batchBudgetUpdates(async () => {
        await updateTransaction(before.id, toTransactionUpdate(draft, before));
        if (otherSide && isMoved && movesOtherSide !== movesByDefault) {
          await updateTransaction(otherSide.id, {
            date: movesOtherSide ? draft.date : otherSide.date,
          });
        }
        await andThen?.();
      });
      showUndoToast(t('Transaction saved'));
    },
    [
      t,
      data,
      movesByDefault,
      batchBudgetUpdates,
      updateTransaction,
      showUndoToast,
    ],
  );

  return { add, change, movesByDefault };
}
