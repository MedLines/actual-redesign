import { useTranslation } from 'react-i18next';

import { ScheduleName } from '../shared/ScheduleName';
import { SchedulePicture } from '../shared/SchedulePicture';

import { ScheduleFactsButton } from './ScheduleFactsButton';
import { ScheduleRowMenu } from './ScheduleRowMenu';
import type { ScheduleRowData } from './scheduleRows';
import { useScheduleChanges } from './useScheduleChanges';

import { useIsReadOnly } from '@/data';
import { Button, PlainButton, TableRow, Text } from '@/design-system';
import { PaidAmount } from '@/features/shared';
import { useDialog } from '@/navigation';

export function CompletedRow({ row }: { row: ScheduleRowData }) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { restart } = useScheduleChanges();
  const { open: edit } = useDialog('schedule');
  const name = <ScheduleName name={row.name} payeeName={row.payeeName} />;
  return (
    <TableRow
      cells={{
        picture: <SchedulePicture payment={row} />,
        name: isReadOnly ? (
          <ScheduleFactsButton row={row}>{name}</ScheduleFactsButton>
        ) : (
          <PlainButton onPress={() => edit(row.id)}>{name}</PlainButton>
        ),
        repeats: <Text tone="mid">{row.repeats}</Text>,
        amount: (
          <PaidAmount
            value={row.amount}
            isApproximate={row.schedule.amountOp !== 'is'}
          />
        ),
        bar: !isReadOnly && (
          <Button size="small" onPress={() => void restart(row)}>
            {t('Restart')}
          </Button>
        ),
        menu: !isReadOnly && <ScheduleRowMenu row={row} />,
      }}
    />
  );
}
