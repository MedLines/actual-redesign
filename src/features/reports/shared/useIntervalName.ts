import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useMonthName } from './useMonthName';

import type { ReportInterval } from '@/data';
import { formatDay } from '@/lib/dates';
import { formatMonth } from '@/lib/months';

export type IntervalName = {
  /** In full, for tables, tips and screen readers. */
  label: string;
  /** Short, to stand under a chart. */
  axisLabel: string;
};

/** Names a day, week, month, quarter or year of a report. */
export function useIntervalName(): (
  start: string,
  interval: ReportInterval,
) => IntervalName {
  const { t } = useTranslation();
  const monthName = useMonthName();
  return useCallback(
    (start, interval) => {
      switch (interval) {
        case 'Daily':
          return {
            label: formatDay(start, 'MMMM d'),
            axisLabel: formatDay(start, 'MMM d'),
          };
        case 'Weekly':
          return {
            label: t('Week of {{day}}', { day: formatDay(start, 'MMMM d') }),
            axisLabel: formatDay(start, 'MMM d'),
          };
        case 'Monthly':
          return {
            label: monthName(start),
            axisLabel: formatMonth(start, 'MMM'),
          };
        case 'Quarterly': {
          const label = formatMonth(start.slice(0, 7), 'QQQ yyyy');
          return { label, axisLabel: label };
        }
        case 'Yearly':
          return { label: start.slice(0, 4), axisLabel: start.slice(0, 4) };
      }
    },
    [t, monthName],
  );
}
