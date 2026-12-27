import { useTranslation } from 'react-i18next';

import { useNearDayText } from '../shared/useNearDayText';
import { useRepeatText } from '../shared/useRepeatText';

import { type DiscoveredSchedule, usePayees, useScheduleDates } from '@/data';
import { Stack, Text } from '@/design-system';
import { PaidAmount, TickRow } from '@/features/shared';

type FoundScheduleRowProps = {
  schedule: DiscoveredSchedule;
  isPicked: boolean;
  onChange: (isPicked: boolean) => void;
};

export function FoundScheduleRow({
  schedule,
  isPicked,
  onChange,
}: FoundScheduleRowProps) {
  const { t } = useTranslation();
  const dayText = useNearDayText();
  const repeatText = useRepeatText();
  const { data: payees = [] } = usePayees();
  const { data: dates } = useScheduleDates(schedule.date, 1);
  const repeats = repeatText(schedule.date);
  const [nextDate] = dates ?? [];
  return (
    <TickRow
      isSelected={isPicked}
      onChange={onChange}
      end={<PaidAmount value={schedule.amount} fraction="auto" />}
    >
      <Stack gap={0}>
        <Text weight="medium" wrap="truncate">
          {payees.find(({ id }) => id === schedule.payee)?.name}
        </Text>
        <Text size="small" tone="soft" wrap="normal">
          {nextDate
            ? t('{{repeats}}, next {{date}}', {
                repeats,
                date: dayText(nextDate),
              })
            : repeats}
        </Text>
      </Stack>
    </TickRow>
  );
}
