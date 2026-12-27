import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';

import { useForecastSource } from './useForecastSource';

import { type BalanceForecastMeta, useBalanceForecast } from '@/data';
import { formatDay } from '@/lib/dates';
import { sum } from '@/lib/money';

const DAYS_IN_A_WEEK = 7;

/** One line for each week or month, with what the schedules move in it. */
export function useBalanceForecastTable(
  meta: BalanceForecastMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const { data: report } = useBalanceForecast(meta);
  const { isFromBudget } = useForecastSource(meta);
  if (!report) return undefined;

  const { points } = report;
  const isMonthly = isFromBudget || meta.granularity === 'Monthly';
  const step = isMonthly ? 1 : DAYS_IN_A_WEEK;
  const lines = points.flatMap((point, index) =>
    index % step === 0
      ? [
          {
            ...point,
            planned: sum(
              points
                .slice(index, index + step)
                .flatMap(({ payments }) => payments)
                .map(({ amount }) => amount),
            ),
          },
        ]
      : [],
  );
  return {
    label: t('Balance to come'),
    columns: [
      { id: 'date', label: isMonthly ? t('Date') : t('Week of') },
      ...(isFromBudget ? [] : [{ id: 'planned', label: t('Scheduled') }]),
      { id: 'balance', label: t('Balance') },
    ],
    rows: lines.map(({ date, planned, balance }) => ({
      id: date,
      cells: {
        date: { text: formatDay(date, 'MMMM d') },
        planned: { amount: planned },
        balance: { amount: balance },
      },
    })),
  };
}
