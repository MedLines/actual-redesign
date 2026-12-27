import { useTranslation } from 'react-i18next';

import type { ScheduleRowData } from './scheduleRows';

import { useScheduleActions } from '@/data';
import { keepFocus, useUndoToast } from '@/features/shared';

/** What you can do with a schedule. Each change says so and can be undone. */
export function useScheduleChanges() {
  const { t } = useTranslation();
  const actions = useScheduleActions();
  const showUndoToast = useUndoToast();
  return {
    post: async ({ id, name, accountName }: ScheduleRowData, today = false) => {
      await keepFocus(() => actions.postScheduledTransaction(id, { today }));
      showUndoToast(
        t('{{name}} is posted to {{account}}', { name, account: accountName }),
      );
    },
    skip: async ({ id, name }: ScheduleRowData) => {
      await keepFocus(() => actions.skipNextDate(id));
      showUndoToast(t('{{name}} is skipped once', { name }));
    },
    complete: async ({ id, name }: ScheduleRowData) => {
      await keepFocus(() => actions.updateSchedule(id, { completed: true }));
      showUndoToast(t('{{name}} is completed', { name }));
    },
    restart: async ({ id, name }: ScheduleRowData) => {
      await keepFocus(() =>
        actions.updateSchedule(id, { completed: false }, true),
      );
      showUndoToast(t('{{name}} is back', { name }));
    },
    remove: async ({ id, name }: Pick<ScheduleRowData, 'id' | 'name'>) => {
      await keepFocus(() => actions.deleteSchedule(id));
      showUndoToast(t('{{name}} is deleted', { name }));
    },
  };
}
