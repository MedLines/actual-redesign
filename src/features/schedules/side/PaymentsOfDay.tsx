import type { ScheduleRowData } from '../list/scheduleRows';
import { SchedulePicture } from '../shared/SchedulePicture';

import { Inline, Text } from '@/design-system';

type PaymentsOfDayProps = {
  payments: readonly { id: string; row: ScheduleRowData; isPaid: boolean }[];
};

/** The picture of the first payment, and how many more there are. */
export function PaymentsOfDay({ payments }: PaymentsOfDayProps) {
  const [first, ...others] = payments;
  if (!first) return null;
  return (
    <Inline gap={2} as="span">
      <SchedulePicture
        payment={first.row}
        size={22}
        isExpected={!first.isPaid}
      />
      {others.length > 0 && (
        <Text size="small" tone="soft">
          {`+${others.length}`}
        </Text>
      )}
    </Inline>
  );
}
