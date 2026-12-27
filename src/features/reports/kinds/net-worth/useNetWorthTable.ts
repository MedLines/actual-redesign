import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';
import { transactionsBehind } from '../../shared/transactionsBehind';
import { useIntervalName } from '../../shared/useIntervalName';

import { pointsInPeriod } from './pointsInPeriod';

import { type NetWorthMeta, useDates, useNetWorth } from '@/data';
import { weekEnd } from '@/lib/dates';

export function useNetWorthTable(
  meta: NetWorthMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const { firstDayOfWeek } = useDates();
  const intervalName = useIntervalName();
  const { data: report } = useNetWorth(meta);
  if (!report) return undefined;

  const { interval = 'Monthly' } = meta;
  const daysOf = (start: string) => {
    if (interval === 'Weekly') {
      return { start, end: weekEnd(start, firstDayOfWeek) };
    }
    return interval === 'Yearly'
      ? { start: `${start}-01`, end: `${start}-12` }
      : { start };
  };
  return {
    label: t('Net worth over time'),
    columns: [
      { id: 'interval', label: t('Date') },
      { id: 'assets', label: t('Assets'), isWideOnly: true },
      { id: 'debts', label: t('Debts'), isWideOnly: true },
      { id: 'netWorth', label: t('Net worth') },
      { id: 'change', label: t('Change') },
    ],
    rows: pointsInPeriod(report.points)
      .toReversed()
      .map(point => ({
        id: point.interval,
        cells: {
          interval: { text: intervalName(point.interval, interval).label },
          assets: { amount: point.assets },
          debts: { amount: point.debts },
          netWorth: { amount: point.netWorth },
          change: {
            amount: point.change,
            href: transactionsBehind({
              filters: meta,
              scope: 'all',
              ...daysOf(point.interval),
            }),
          },
        },
      })),
  };
}
