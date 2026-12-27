import { useTranslation } from 'react-i18next';

import { SchedulePicture } from '../shared/SchedulePicture';

import type { ScheduleRowData } from './scheduleRows';
import { useScheduleActionGroups } from './useScheduleActionGroups';
import { useScheduleFacts } from './useScheduleFacts';

import { useIsReadOnly, useTransactions } from '@/data';
import {
  ActionList,
  AmountSummary,
  Facts,
  Sheet,
  Stack,
} from '@/design-system';
import { useDialog } from '@/navigation';

type ScheduleSheetProps = {
  row: ScheduleRowData;
  isOpen: boolean;
  onClose: () => void;
};

/** Everything about a schedule on a phone, with what you can do. */
export function ScheduleSheet({ row, isOpen, onClose }: ScheduleSheetProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const factsOf = useScheduleFacts();
  const actionGroupsOf = useScheduleActionGroups();
  const { open: edit } = useDialog('schedule');
  const { data } = useTransactions();
  const linkedCount = (data?.transactions ?? []).filter(
    ({ schedule }) => schedule === row.id,
  ).length;
  const [first = [], second = []] = actionGroupsOf(row);

  return (
    <Sheet
      title={row.name}
      picture={<SchedulePicture payment={row} size={30} />}
      isOpen={isOpen}
      onOpenChange={onClose}
    >
      <Stack gap={16}>
        <AmountSummary
          title={t('Amount')}
          isTitleShown={false}
          value={Math.abs(row.amount)}
        />
        <Facts facts={factsOf(row)} />
        {!isReadOnly && (
          <ActionList
            label={t('Actions for {{name}}', { name: row.name })}
            actions={[
              ...first,
              {
                id: 'transactions',
                label:
                  linkedCount > 0
                    ? t('Transactions ({{count}})', { count: linkedCount })
                    : t('Transactions'),
                onPress: () => edit(`transactions:${row.id}`),
              },
              ...second,
            ].map(({ onPress, ...action }) => ({
              ...action,
              onPress: () => {
                onPress();
                if (action.id === 'delete') onClose();
              },
            }))}
          />
        )}
      </Stack>
    </Sheet>
  );
}
