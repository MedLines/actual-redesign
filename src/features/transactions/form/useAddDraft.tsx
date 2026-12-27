import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useQuestion } from '../shared/useQuestion';

import { toNewTransaction, type TransactionDraft } from './transactionDraft';
import { useSaveTransaction } from './useSaveTransaction';
import type { TransactionForm } from './useTransactionForm';

import { useDates, usePending, useScheduleActions } from '@/data';
import { useDayText, useUndoToast } from '@/features/shared';

/** Adds what was typed. A day that is still to come can become a schedule instead. */
export function useAddDraft(): {
  /** The question about a day that is still to come. */
  dialog: ReactNode;
  isPending: boolean;
  /** Whether it was added. Shows in the form what is still missing. */
  add: (form: TransactionForm) => Promise<boolean>;
} {
  const { t } = useTranslation();
  const { today } = useDates();
  const dayText = useDayText();
  const save = useSaveTransaction();
  const { createSchedule } = useScheduleActions();
  const showUndoToast = useUndoToast();
  const [dialog, ask] = useQuestion();

  const schedule = async (draft: TransactionDraft) => {
    const { date, amount, payee, category, notes } = toNewTransaction(draft);
    await createSchedule({
      account: draft.accountId,
      date,
      amount,
      amountOp: 'is',
      posts_transaction: true,
      payee,
      category,
      notes,
    });
    showUndoToast(t('Scheduled for {{day}}', { day: dayText(date) }));
  };

  const { run, isPending } = usePending(async (form: TransactionForm) => {
    const draft = await form.settle();
    if (!form.validate()) return false;
    const canBeSchedule = draft.parts.length === 0 && draft.scheduleId === null;
    if (draft.date > today && canBeSchedule) {
      const answer = await ask({
        title: t('Make it a schedule?'),
        text: t(
          '{{day}} is still to come. A schedule shows it ahead and adds it when it is due.',
          { day: dayText(draft.date) },
        ),
        yes: t('Make a schedule'),
        no: t('Add it now'),
      });
      if (answer === null) return false;
      if (answer === 'yes') {
        await schedule(draft);
        return true;
      }
    }
    await save.add(draft);
    return true;
  });
  return { dialog, isPending, add: run };
}
