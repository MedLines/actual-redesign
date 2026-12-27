import { useTranslation } from 'react-i18next';

import type { ScheduleRowData } from './scheduleRows';
import { useScheduleChanges } from './useScheduleChanges';

import { useDialog } from '@/navigation';

export type ScheduleAction = {
  id: string;
  label: string;
  onPress: () => void;
};

/** The actions of a schedule: about its next date, then about itself. */
export function useScheduleActionGroups(): (
  row: ScheduleRowData,
) => ScheduleAction[][] {
  const { t } = useTranslation();
  const { post, skip, complete, restart, remove } = useScheduleChanges();
  const { open: edit } = useDialog('schedule');

  return row => {
    const editAction = {
      id: 'edit',
      label: t('Edit schedule'),
      onPress: () => edit(row.id),
    };
    const deleteAction = {
      id: 'delete',
      label: t('Delete'),
      onPress: () => void remove(row),
    };
    if (row.status === 'completed') {
      return [
        [
          {
            id: 'restart',
            label: t('Restart'),
            onPress: () => void restart(row),
          },
        ],
        [editAction, deleteAction],
      ];
    }
    const isRecurring = typeof row.schedule.date !== 'string';
    return [
      [
        {
          id: 'post',
          label: t('Post transaction'),
          onPress: () => void post(row),
        },
        {
          id: 'post-today',
          label: t('Post with today’s date'),
          onPress: () => void post(row, true),
        },
        ...(isRecurring
          ? [
              {
                id: 'skip',
                label: t('Skip this date'),
                onPress: () => void skip(row),
              },
            ]
          : []),
      ],
      [
        editAction,
        {
          id: 'complete',
          label: t('Complete'),
          onPress: () => void complete(row),
        },
        deleteAction,
      ],
    ];
  };
}
