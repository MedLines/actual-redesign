import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ScheduleRowData } from '../list/scheduleRows';
import { usePaidPayments } from '../list/usePaidPayments';

import { PaymentsOfDay } from './PaymentsOfDay';

import { useDates, useExpectedPayments } from '@/data';
import {
  Card,
  CardHeader,
  ChartLegend,
  IconButton,
  MonthCalendar,
  useHasSideColumn,
} from '@/design-system';
import { groupBy } from '@/lib/collections';
import {
  addMonths,
  formatMonth,
  monthEnd,
  monthOf,
  yearOf,
} from '@/lib/months';

type PaymentCalendarProps = {
  rows: readonly ScheduleRowData[];
};

/** A month with a picture for everything that was paid or is still to come. */
export function PaymentCalendar({ rows }: PaymentCalendarProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const hasSideColumn = useHasSideColumn();
  const [month, setMonth] = useState(monthOf(today));
  const paid = usePaidPayments(month, rows);
  const { data: expected = [] } = useExpectedPayments({
    until: monthEnd(month),
  });

  const rowById = new Map(rows.map(row => [row.id, row]));
  const toCome = expected.flatMap(({ id, schedule, date, status }) => {
    const row = rowById.get(schedule);
    return row && monthOf(date) === month
      ? [{ id, row, date, isPaid: false, isMissed: status === 'missed' }]
      : [];
  });
  const byDay = groupBy(
    [
      ...paid.map(payment => ({
        ...payment,
        isPaid: true,
        isMissed: false,
      })),
      ...toCome,
    ],
    ({ date }) => date,
  );
  const title = formatMonth(
    month,
    yearOf(month) === yearOf(today) ? 'MMMM' : 'MMMM yyyy',
  );

  return (
    <Card isStretched>
      <CardHeader
        look="plain"
        title={title}
        actions={
          <>
            <IconButton
              icon="chevron-left"
              label={t('Previous month')}
              size="row"
              look="quiet"
              onPress={() => setMonth(addMonths(month, -1))}
            />
            <IconButton
              icon="chevron-right"
              label={t('Next month')}
              size="row"
              look="quiet"
              onPress={() => setMonth(addMonths(month, 1))}
            />
          </>
        }
      />
      <MonthCalendar
        label={t('Payments in {{month}}', { month: title })}
        month={month}
        today={today}
        height={hasSideColumn ? 'fill' : undefined}
        days={[...byDay].map(([day, payments]) => ({
          day,
          content: <PaymentsOfDay payments={payments} />,
          note: payments
            .map(({ row: { name }, isPaid, isMissed }) => {
              if (isPaid) return t('{{name}}, paid', { name });
              return isMissed
                ? t('{{name}}, missed', { name })
                : t('{{name}}, to come', { name });
            })
            .join('\n'),
        }))}
      />
      <ChartLegend
        items={[
          { id: 'paid', label: t('Paid'), hue: 'gray', look: 'dot' },
          { id: 'to-come', label: t('To come'), hue: 'gray', look: 'ring' },
        ]}
      />
    </Card>
  );
}
