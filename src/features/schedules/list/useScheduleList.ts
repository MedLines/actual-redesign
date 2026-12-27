import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  readScheduleSort,
  type ScheduleRowData,
  type ScheduleSort,
  sortRows,
} from './scheduleRows';
import { useScheduleRows } from './useScheduleRows';

import { useDates, useDevicePreferences } from '@/data';
import { groupBy } from '@/lib/collections';
import { formatMonth, monthOf, yearOf } from '@/lib/months';
import { useAddressState } from '@/navigation';

export type ScheduleGroup = {
  id: string;
  title: string;
  rows: ScheduleRowData[];
};

function isDueNow({ status }: ScheduleRowData): boolean {
  return status === 'missed' || status === 'due';
}

/** The schedules that fit the search, in the groups the page shows. */
export function useScheduleList() {
  const { t } = useTranslation();
  const { today, format } = useDates();
  const { data: preferences } = useDevicePreferences();
  const { rows, ...expected } = useScheduleRows();
  const [search, setSearch] = useAddressState('search');
  const wanted = (search ?? '').trim().toLowerCase();
  const sortText = preferences?.['schedules.sort'];
  const showsCompleted = preferences?.['schedules.showCompleted'] ?? false;

  const matches = useMemo(() => {
    const textOf = (row: ScheduleRowData) =>
      [
        row.name,
        row.payeeName,
        row.accountName,
        row.repeats,
        format(row.date, 'MMMM d'),
        (Math.abs(row.amount) / 100).toFixed(2),
      ]
        .join('\n')
        .toLowerCase();
    return rows?.filter(row => textOf(row).includes(wanted));
  }, [rows, wanted, format]);

  const groups = useMemo((): ScheduleGroup[] | undefined => {
    if (!matches) return undefined;
    const sort: ScheduleSort = readScheduleSort(sortText);
    const open = sortRows(
      matches.filter(({ status }) => status !== 'completed'),
      sort,
    );
    if (sort.column !== 'date') {
      return open.length === 0
        ? []
        : [{ id: 'open', title: t('To come'), rows: open }];
    }
    const due = open.filter(isDueNow);
    const byMonth = groupBy(
      open.filter(row => !isDueNow(row)),
      ({ date }) => monthOf(date),
    );
    return [
      ...(due.length > 0
        ? [{ id: 'due', title: t('Due now'), rows: due }]
        : []),
      ...[...byMonth].map(([month, members]) => ({
        id: month,
        title: formatMonth(
          month,
          monthOf(today) >= month || isWithinAYear(today, month)
            ? 'MMMM'
            : 'MMMM yyyy',
        ),
        rows: members,
      })),
    ];
  }, [matches, sortText, today, t]);

  return {
    ...expected,
    hasSchedules: rows !== undefined && rows.length > 0,
    /** All of them, whatever the search says. */
    rows,
    groups,
    completed: showsCompleted
      ? matches?.filter(({ status }) => status === 'completed')
      : undefined,
    search: search ?? '',
    setSearch: (text: string) => setSearch(text || null),
  };
}

/** The name of a month alone is clear until the same name comes again. */
function isWithinAYear(today: string, month: string): boolean {
  const years = Number(yearOf(month)) - Number(yearOf(today));
  return years === 0 || (years === 1 && month.slice(5) < today.slice(5, 7));
}
