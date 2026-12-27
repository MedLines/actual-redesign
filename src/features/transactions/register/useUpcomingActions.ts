import { useTranslation } from 'react-i18next';

import type { UpcomingRow } from './useUpcomingRows';

import { useDates, useScheduleActions, useSchedules } from '@/data';
import type { ActionListItem } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { useDialog } from '@/navigation';

/** What can be done with a payment that is expected. Opening its schedule comes last. */
export function useUpcomingActions(
  row: UpcomingRow,
  payeeName: string,
): ActionListItem[] {
  const { t } = useTranslation();
  const { today } = useDates();
  const { data: schedules } = useSchedules();
  const { postScheduledTransaction, skipNextDate, updateSchedule } =
    useScheduleActions();
  const showUndoToast = useUndoToast();
  const { open } = useDialog('schedule');
  const schedule = schedules?.find(({ id }) => id === row.schedule);
  const isOnce = typeof schedule?.date === 'string';

  const post = async (isToday: boolean) => {
    await postScheduledTransaction(row.schedule, { today: isToday });
    showUndoToast(t('{{payee}} is posted', { payee: payeeName }));
  };
  const skip = async () => {
    await skipNextDate(row.schedule);
    showUndoToast(t('{{payee}} is skipped this time', { payee: payeeName }));
  };
  const complete = async () => {
    await updateSchedule(row.schedule, { completed: true });
    showUndoToast(t('{{payee}} is completed', { payee: payeeName }));
  };
  const postToday: ActionListItem = {
    id: 'post-today',
    label: t('Post transaction today'),
    onPress: () => void post(true),
  };
  return [
    {
      id: 'post',
      label: t('Post transaction'),
      onPress: () => void post(false),
    },
    ...(row.date === today ? [] : [postToday]),
    isOnce
      ? {
          id: 'complete',
          label: t('Mark as completed'),
          onPress: () => void complete(),
        }
      : {
          id: 'skip',
          label: t('Skip this date'),
          onPress: () => void skip(),
        },
    {
      id: 'edit',
      label: t('Edit schedule'),
      onPress: () => open(row.schedule),
    },
  ];
}
