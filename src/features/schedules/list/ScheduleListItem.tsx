import { useTranslation } from 'react-i18next';

import { ScheduleName } from '../shared/ScheduleName';
import { SchedulePicture } from '../shared/SchedulePicture';
import { useNearDayText } from '../shared/useNearDayText';

import type { ScheduleRowData } from './scheduleRows';
import { useScheduleChanges } from './useScheduleChanges';

import { useIsReadOnly, useMoney } from '@/data';
import { Button, CategoryBar, ListItem, Stack, Text } from '@/design-system';
import { PaidAmount, useCategoryPicture } from '@/features/shared';

type ScheduleListItemProps = {
  row: ScheduleRowData;
  /** The balance that fills a whole bar. */
  fullBalance: number;
  onOpen: () => void;
};

/** `Every week` in the middle of a line. */
function continued(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function ScheduleListItem({
  row,
  fullBalance,
  onOpen,
}: ScheduleListItemProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const dayText = useNearDayText();
  const money = useMoney();
  const pictureOf = useCategoryPicture();
  const { post } = useScheduleChanges();
  const { status, balanceAfter, schedule } = row;
  const isDue = status === 'missed' || status === 'due';
  const canPost = isDue && !isReadOnly;
  const date = dayText(row.date);

  const detail = () => {
    switch (status) {
      case 'missed':
        return (
          <Text size="small" weight="medium" tone="negative">
            {t('{{date}}, missed', { date })}
          </Text>
        );
      case 'due':
        return (
          <Text size="small" weight="medium" tone="due">
            {t('{{date}}, due today', { date })}
          </Text>
        );
      case 'completed':
        return row.repeats;
      default:
        return t('{{date}}, {{repeats}}', {
          date,
          repeats: continued(row.repeats),
        });
    }
  };

  return (
    <ListItem
      picture={<SchedulePicture payment={row} size={30} />}
      name={<ScheduleName name={row.name} payeeName={row.payeeName} />}
      detail={detail()}
      state={
        <Stack gap={0} align="end">
          <PaidAmount
            value={row.amount}
            isApproximate={schedule.amountOp !== 'is'}
          />
          {balanceAfter !== null && (
            <Text size="small" tone="dim">
              {t('{{amount}} left', {
                amount: money.format(balanceAfter, { fraction: 'hide' }),
              })}
            </Text>
          )}
        </Stack>
      }
      end={
        canPost && (
          <Button size="small" onPress={() => void post(row)}>
            {t('Post')}
          </Button>
        )
      }
      bar={
        !canPost &&
        balanceAfter !== null && (
          <CategoryBar
            hue={pictureOf(row.category).hue}
            share={balanceAfter / fullBalance}
          />
        )
      }
      onPress={onOpen}
    />
  );
}
