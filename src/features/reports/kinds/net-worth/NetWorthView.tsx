import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';
import { useIntervalAxis } from '../../shared/useIntervalAxis';
import { useIntervalName } from '../../shared/useIntervalName';
import { withShades } from '../../shared/withShades';

import { pointsInPeriod } from './pointsInPeriod';

import { type NetWorthMeta, type NetWorthReport, useNetWorth } from '@/data';
import {
  AmountSummary,
  ChartLegend,
  ColumnChart,
  type Hue,
  StackedColumnChart,
  useFormat,
} from '@/design-system';

const accountHues: readonly Hue[] = [
  'sky',
  'leaf',
  'amber',
  'plum',
  'sea',
  'pink',
];

/** What everything is worth now, and how it got there. */
export function NetWorthView({
  meta,
  size,
  isNarrow,
}: ReportViewProps<NetWorthMeta>) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const intervalName = useIntervalName();
  const axisOf = useIntervalAxis(isNarrow);
  const height = useChartHeight(size);
  const query = useNetWorth(meta);
  const { interval = 'Monthly' } = meta;

  const change = ({ points, totalChange }: NetWorthReport): string => {
    const first = pointsInPeriod(points)[0];
    if (!first || totalChange === 0) return t('No change yet');
    const values = {
      amount: formatAmount(Math.abs(totalChange), { fraction: 'hide' }),
      start: intervalName(first.interval, interval).label,
    };
    return totalChange > 0
      ? t('Up {{amount}} since {{start}}', values)
      : t('Down {{amount}} since {{start}}', values);
  };

  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={({ accounts }) => accounts.length === 0}
      emptyText={t('What you own and owe adds up here.')}
    >
      {report => {
        const points = pointsInPeriod(report.points);
        const names = axisOf(
          points.map(point => point.interval),
          interval,
        );
        const columns = points.map((point, index) => ({
          id: point.interval,
          label: names[index]?.label ?? '',
          axisLabel: names[index]?.axisLabel,
          isCurrent: index === points.length - 1,
          value: point.netWorth,
        }));
        const label = t('Net worth over time');
        const accounts = withShades(
          report.accounts.map(({ id, name }, index) => ({
            id,
            label: name,
            hue: accountHues[index % accountHues.length] ?? 'gray',
          })),
        );
        return (
          <>
            <AmountSummary
              title={t('Net worth')}
              isTitleShown={false}
              value={report.netWorth}
              tone="negative"
              detail={change(report)}
            />
            {meta.mode === 'stacked' ? (
              <>
                <StackedColumnChart
                  label={label}
                  columns={columns}
                  height={height}
                  series={accounts.map(account => ({
                    ...account,
                    values: points.map(
                      point => point.balances[account.id] ?? 0,
                    ),
                  }))}
                />
                <ChartLegend items={accounts} />
              </>
            ) : (
              <ColumnChart label={label} columns={columns} height={height} />
            )}
          </>
        );
      }}
    </ReportContent>
  );
}
