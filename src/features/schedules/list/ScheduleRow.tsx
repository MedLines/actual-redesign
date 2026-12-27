import { useTranslation } from 'react-i18next';

import { ScheduleName } from '../shared/ScheduleName';
import { SchedulePicture } from '../shared/SchedulePicture';
import { useNearDayText } from '../shared/useNearDayText';

import { DueText } from './DueText';
import { ScheduleFactsButton } from './ScheduleFactsButton';
import { ScheduleRowMenu } from './ScheduleRowMenu';
import type { ScheduleRowData } from './scheduleRows';
import { useScheduleChanges } from './useScheduleChanges';

import { useIsReadOnly } from '@/data';
import {
  Amount,
  Button,
  CategoryBar,
  PlainButton,
  TableRow,
  Text,
} from '@/design-system';
import { PaidAmount } from '@/features/shared';
import { useDialog } from '@/navigation';

type ScheduleRowProps = {
  row: ScheduleRowData;
  /** The balance that fills a whole bar. */
  fullBalance: number;
};

export function ScheduleRow({ row, fullBalance }: ScheduleRowProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const dayText = useNearDayText();
  const { post } = useScheduleChanges();
  const { open: edit } = useDialog('schedule');
  const { balanceAfter, status, schedule } = row;
  const isDue = status === 'missed' || status === 'due';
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
        date: <Text tone="mid">{dayText(row.date)}</Text>,
        repeats: isDue ? (
          <DueText status={status} />
        ) : (
          <Text tone="mid">{row.repeats}</Text>
        ),
        amount: (
          <PaidAmount
            value={row.amount}
            isApproximate={schedule.amountOp !== 'is'}
          />
        ),
        bar:
          isDue && !isReadOnly ? (
            <Button size="small" onPress={() => void post(row)}>
              {t('Post')}
            </Button>
          ) : (
            balanceAfter !== null && (
              <CategoryBar hue="sky" share={balanceAfter / fullBalance} />
            )
          ),
        left: balanceAfter !== null && (
          <Amount value={balanceAfter} fraction="hide" tone="negative" />
        ),
        menu: !isReadOnly && <ScheduleRowMenu row={row} />,
      }}
    />
  );
}
