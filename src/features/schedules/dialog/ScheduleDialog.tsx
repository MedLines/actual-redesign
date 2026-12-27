import { useTranslation } from 'react-i18next';

import { readScheduleItem } from './dialogItem';
import { ScheduleEditor } from './ScheduleEditor';
import {
  formFromSchedule,
  formFromTransaction,
  newScheduleForm,
} from './scheduleForm';

import { useAccounts, useDates, useSchedules, useTransactions } from '@/data';
import { Dialog, Text } from '@/design-system';
import { addDays, addMonthsToDay } from '@/lib/dates';
import { useFormDialog } from '@/navigation';

/** The same day of the first month that is not over. */
function monthlyAfter(day: string, today: string): string {
  let count = 1;
  while (addMonthsToDay(day, count) <= today) count += 1;
  return addMonthsToDay(day, count);
}

/** Adds a schedule or changes one, wherever `useDialog('schedule')` opens it. */
export function ScheduleDialog() {
  const { t } = useTranslation();
  const { key, isOpen, itemId, close } = useFormDialog('schedule');
  const { today } = useDates();
  const { data: schedules } = useSchedules();
  const { data: accounts } = useAccounts();
  const { data: transactions } = useTransactions();
  if (!schedules || !accounts || !transactions) return null;

  const { scheduleId, transactionIds, tab } = readScheduleItem(itemId);
  const schedule = schedules.find(({ id }) => id === scheduleId);
  if (scheduleId && !schedule) {
    return (
      <Dialog title={t('Edit schedule')} isOpen={isOpen} onOpenChange={close}>
        <Text as="p" tone="mid">
          {t('This schedule does not exist anymore.')}
        </Text>
      </Dialog>
    );
  }

  const initialForm = () => {
    if (schedule) return formFromSchedule(schedule);
    const source = transactions.transactions.find(({ id }) =>
      transactionIds.includes(id),
    );
    return source
      ? formFromTransaction(source, monthlyAfter(source.date, today))
      : newScheduleForm(
          addDays(today, 1),
          accounts.find(({ closed }) => !closed)?.id ?? null,
        );
  };
  return (
    <ScheduleEditor
      key={key}
      scheduleId={scheduleId}
      initialForm={initialForm}
      initialTab={tab}
      initialLinkedIds={
        scheduleId
          ? transactions.transactions
              .filter(transaction => transaction.schedule === scheduleId)
              .map(({ id }) => id)
          : transactionIds
      }
      isOpen={isOpen}
      onClose={close}
    />
  );
}
