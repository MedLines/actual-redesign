import { type ScheduleForm, toSchedule } from './scheduleForm';

import {
  useBatch,
  usePayees,
  usePending,
  useScheduleActions,
  useTransactionActions,
} from '@/data';

type SaveOptions = {
  scheduleId: string | null;
  form: ScheduleForm;
  /** The form as it was when it opened. */
  initialForm: ScheduleForm;
  linkedIds: ReadonlySet<string>;
  initialLinkedIds: readonly string[];
};

const dateFields = ['date', 'repeats', 'custom', 'weekend'] as const;

/** Saves the schedule and its links to transactions as one change. */
export function useSaveSchedule() {
  const { data: payees = [] } = usePayees();
  const { createSchedule, updateSchedule } = useScheduleActions();
  const { batchUpdateTransactions } = useTransactionActions();
  const { batchBudgetUpdates } = useBatch();

  const save = async ({
    scheduleId,
    form,
    initialForm,
    linkedIds,
    initialLinkedIds,
  }: SaveOptions) => {
    const payee = payees.find(({ id }) => id === form.payee);
    const schedule = toSchedule(form, Boolean(payee?.transfer_acct));
    if (!schedule) return;
    const { date, ...facts } = schedule;
    // Writing the same dates again would forget the ones that were skipped.
    const hasNewDates = dateFields.some(
      field => form[field] !== initialForm[field],
    );

    await batchBudgetUpdates(async () => {
      const id = scheduleId ?? (await createSchedule(schedule));
      if (scheduleId) {
        await updateSchedule(scheduleId, hasNewDates ? schedule : facts);
      }
      const wasLinked = new Set(scheduleId ? initialLinkedIds : []);
      const updated = [
        ...[...linkedIds]
          .filter(transactionId => !wasLinked.has(transactionId))
          .map(transactionId => ({ id: transactionId, schedule: id })),
        ...[...wasLinked]
          .filter(transactionId => !linkedIds.has(transactionId))
          .map(transactionId => ({ id: transactionId, schedule: null })),
      ];
      if (updated.length > 0) await batchUpdateTransactions({ updated });
    });
  };
  return usePending(save);
}
