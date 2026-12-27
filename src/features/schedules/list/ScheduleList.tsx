import { useTranslation } from 'react-i18next';

import { ScheduleListGroup } from './ScheduleListGroup';
import { ScheduleListItem } from './ScheduleListItem';
import { type ScheduleRowData, sumOfPayments } from './scheduleRows';
import type { ScheduleGroup } from './useScheduleList';

type ScheduleListProps = {
  groups: readonly ScheduleGroup[];
  completed: readonly ScheduleRowData[];
  onOpen: (id: string) => void;
};

/** The schedules on a phone. */
export function ScheduleList({ groups, completed, onOpen }: ScheduleListProps) {
  const { t } = useTranslation();
  const fullBalance = Math.max(
    1,
    ...groups.flatMap(({ rows }) =>
      rows.map(({ balanceAfter }) => balanceAfter ?? 0),
    ),
  );
  const itemFor = (row: ScheduleRowData) => (
    <ScheduleListItem
      key={row.id}
      row={row}
      fullBalance={fullBalance}
      onOpen={() => onOpen(row.id)}
    />
  );
  return (
    <>
      {groups.map(({ id, title, rows }) => (
        <ScheduleListGroup key={id} title={title} total={sumOfPayments(rows)}>
          {rows.map(itemFor)}
        </ScheduleListGroup>
      ))}
      {completed.length > 0 && (
        <ScheduleListGroup title={t('Completed')}>
          {completed.map(itemFor)}
        </ScheduleListGroup>
      )}
    </>
  );
}
