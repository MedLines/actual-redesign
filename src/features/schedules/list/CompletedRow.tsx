import { useTranslation } from 'react-i18next';

import { ScheduleName } from '../shared/ScheduleName';
import { SchedulePicture } from '../shared/SchedulePicture';

import { ScheduleRowMenu } from './ScheduleRowMenu';
import type { ScheduleRowData } from './scheduleRows';
import { useScheduleChanges } from './useScheduleChanges';

import { Button, PlainButton, TableRow, Text } from '@/design-system';
import { PaidAmount } from '@/features/shared';
import { useDialog } from '@/navigation';

export function CompletedRow({ row }: { row: ScheduleRowData }) {
  const { t } = useTranslation();
  const { restart } = useScheduleChanges();
  const { open: edit } = useDialog('schedule');
  return (
    <TableRow
      cells={{
        picture: <SchedulePicture payment={row} />,
        name: (
          <PlainButton onPress={() => edit(row.id)}>
            <ScheduleName name={row.name} payeeName={row.payeeName} />
          </PlainButton>
        ),
        repeats: <Text tone="mid">{row.repeats}</Text>,
        amount: (
          <PaidAmount
            value={row.amount}
            isApproximate={row.schedule.amountOp !== 'is'}
          />
        ),
        bar: (
          <Button size="small" onPress={() => void restart(row)}>
            {t('Restart')}
          </Button>
        ),
        menu: <ScheduleRowMenu row={row} />,
      }}
    />
  );
}
