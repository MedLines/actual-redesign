import { type ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useOldPayeeQuestion } from '../shared/useOldPayeeQuestion';
import { useReconciledQuestion } from '../shared/useReconciledQuestion';

import type { OtherSide } from './OtherSideOption';
import { draftOf } from './transactionDraft';
import { useSaveTransaction } from './useSaveTransaction';
import { type TransactionForm, useTransactionForm } from './useTransactionForm';

import { type Transaction, usePending, useTransactionActions } from '@/data';
import { useUndoToast } from '@/features/shared';

type EditDraft = {
  form: TransactionForm;
  otherSide: OtherSide;
  /** What has to be asked before it is saved. */
  dialog: ReactNode;
  isPending: boolean;
  /** Whether it was saved. */
  save: () => Promise<boolean>;
  /** Whether it was deleted. */
  remove: () => Promise<boolean>;
};

/** Changes a transaction that is in the budget already. */
export function useEditDraft(transaction: Transaction): EditDraft {
  const { t } = useTranslation();
  const initial = useMemo(() => draftOf(transaction), [transaction]);
  const form = useTransactionForm(initial);
  const { change, movesByDefault } = useSaveTransaction();
  const [chosenMoves, setChosenMoves] = useState<boolean | null>(null);
  const moves = chosenMoves ?? movesByDefault;
  const { deleteTransaction } = useTransactionActions();
  const showUndoToast = useUndoToast();
  const [reconciledDialog, mayChange] = useReconciledQuestion();
  const [payeeDialog, askAboutOldPayee] = useOldPayeeQuestion();

  const saving = usePending(async () => {
    if (!(await mayChange([transaction], 'change'))) return false;
    const settleOldPayee = await askAboutOldPayee(
      transaction.payee,
      form.draft.payeeId,
    );
    await change(form.draft, transaction, {
      movesOtherSide: moves,
      andThen: settleOldPayee,
    });
    return true;
  });
  const removing = usePending(async () => {
    if (!(await mayChange([transaction], 'delete'))) return false;
    await deleteTransaction(transaction.id);
    showUndoToast(t('Transaction deleted'));
    return true;
  });
  return {
    form,
    otherSide: {
      isShown:
        transaction.transfer_id !== null &&
        form.draft.date !== transaction.date,
      moves,
      onChange: setChosenMoves,
    },
    dialog: (
      <>
        {reconciledDialog}
        {payeeDialog}
      </>
    ),
    isPending: saving.isPending || removing.isPending,
    save: saving.run,
    remove: removing.run,
  };
}
