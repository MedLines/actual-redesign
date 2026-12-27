import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';

import { monthLabels } from './monthLabels';
import { useForecastSource } from './useForecastSource';

import { type BalanceForecastMeta, useBalanceForecast } from '@/data';
import { AmountSummary, ColumnChart, useIsPhone } from '@/design-system';
import { formatDay } from '@/lib/dates';

/** The most columns that still read as columns. */
const MOST_COLUMNS = 31;

/** What the accounts will hold on the days to come, with the lowest point on top. */
export function BalanceForecastView({
  meta,
  size,
  isNarrow,
}: ReportViewProps<BalanceForecastMeta>) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const height = useChartHeight(size);
  const { isFromBudget } = useForecastSource(meta);
  const query = useBalanceForecast(meta);
  return (
    <ReportContent
      query={query}
      filters={isFromBudget ? undefined : meta}
      isEmpty={({ points }) =>
        points.every(({ balance, payments }) => !balance && !payments.length)
      }
      emptyText={t('Schedules show here what your accounts will hold.')}
    >
      {({ points, lowest }) => {
        const step = Math.ceil(points.length / MOST_COLUMNS);
        const shown = points.filter((_, index) => index % step === 0);
        const names = monthLabels(
          shown.map(({ date }) => date),
          isNarrow || isPhone ? 'narrow' : 'wide',
        );
        const values = { day: formatDay(lowest.date, 'MMM d') };
        return (
          <>
            <AmountSummary
              title={t('Lowest balance')}
              isTitleShown={size === 'page'}
              value={lowest.balance}
              tone="negative"
              detail={
                lowest.balance < 0
                  ? size === 'page'
                    ? t('on {{day}}. Move money before then', values)
                    : t('lowest, on {{day}}. Move money before then', values)
                  : size === 'page'
                    ? t('on {{day}}', values)
                    : t('lowest, on {{day}}', values)
              }
            />
            <ColumnChart
              label={t('Balance to come')}
              height={height}
              columns={shown.map(({ date, balance }, index) => ({
                id: date,
                label: formatDay(date, 'MMMM d'),
                axisLabel: isFromBudget
                  ? formatDay(date, 'MMM')
                  : index === 0
                    ? t('Today')
                    : names[index],
                value: balance,
                isCurrent: index === 0 && !isFromBudget,
                isExpected: index > 0 || isFromBudget,
              }))}
            />
          </>
        );
      }}
    </ReportContent>
  );
}
