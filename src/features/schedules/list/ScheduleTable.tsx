import { useTranslation } from 'react-i18next';

import { CompletedRow } from './CompletedRow';
import { PaidRow } from './PaidRow';
import { ScheduleRow } from './ScheduleRow';
import { type ScheduleRowData, sumOfPayments } from './scheduleRows';
import { ScheduleTableGroup } from './ScheduleTableGroup';
import type { PaidPayment } from './usePaidPayments';
import type { ScheduleGroup } from './useScheduleList';

import { useDates, useIsReadOnly } from '@/data';
import { Table, type TableColumn, TableHeader } from '@/design-system';

type ScheduleTableProps = {
  groups: readonly ScheduleGroup[];
  paid: readonly PaidPayment[];
  completed: readonly ScheduleRowData[];
};

export function ScheduleTable({ groups, paid, completed }: ScheduleTableProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { today, format } = useDates();
  const columns: TableColumn[] = [
    { id: 'picture', label: '', width: 'picture' },
    { id: 'name', label: '', width: 'nameNarrow' },
    {
      id: 'date',
      label: t('Date'),
      // An exported budget can be years old, and then its dates have a year.
      width: isReadOnly ? 'label' : 'date',
    },
    { id: 'repeats', label: t('Repeats'), width: 'labelNarrow' },
    { id: 'amount', label: t('Amount'), width: 'amountNarrow', align: 'end' },
    { id: 'bar', label: t('Left after'), width: 'barOrButton' },
    { id: 'left', label: '', width: 'amountNarrow', align: 'end' },
    ...(isReadOnly ? [] : [{ id: 'menu', label: '', width: 'menu' } as const]),
  ];
  const fullBalance = Math.max(
    1,
    ...groups.flatMap(({ rows }) =>
      rows.map(({ balanceAfter }) => balanceAfter ?? 0),
    ),
  );
  return (
    <Table label={t('Schedules')} columns={columns}>
      <TableHeader title={t('All schedules')} />
      {groups.map(({ id, title, rows }) => (
        <ScheduleTableGroup
          key={id}
          title={title}
          total={sumOfPayments(rows)}
          isLast={
            id === groups.at(-1)?.id && paid.length + completed.length === 0
          }
        >
          {rows.map(row => (
            <ScheduleRow key={row.id} row={row} fullBalance={fullBalance} />
          ))}
        </ScheduleTableGroup>
      ))}
      {paid.length > 0 && (
        <ScheduleTableGroup
          title={t('Paid in {{month}}', { month: format(today, 'MMMM') })}
          total={sumOfPayments(paid)}
          isLast={completed.length === 0}
        >
          {paid.map(payment => (
            <PaidRow
              key={payment.id}
              payment={payment}
              fullBalance={fullBalance}
            />
          ))}
        </ScheduleTableGroup>
      )}
      {completed.length > 0 && (
        <ScheduleTableGroup title={t('Completed')} isLast>
          {completed.map(row => (
            <CompletedRow key={row.id} row={row} />
          ))}
        </ScheduleTableGroup>
      )}
    </Table>
  );
}
