import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';

import { crossoverYears } from './crossoverYears';

import { type CrossoverMeta, useCrossover, useDates } from '@/data';
import { AmountSummary, ColumnChart, useFormat } from '@/design-system';
import { formatMonth } from '@/lib/months';

/** The most columns that still read as columns. */
const MOST_COLUMNS = 14;

/** When the savings pay for the spending, and how far they are now. */
export function CrossoverView({ meta, size }: ReportViewProps<CrossoverMeta>) {
  const { t } = useTranslation();
  const { today } = useDates();
  const { formatAmount } = useFormat();
  const height = useChartHeight(size);
  const query = useCrossover(meta);
  return (
    <ReportContent
      query={query}
      isEmpty={({ points }) => (points.at(-1)?.expenses ?? 0) <= 0}
      emptyText={t('Needs a full month of spending.')}
    >
      {({ points, crossoverMonth, yearsToCrossover }) => {
        const years = crossoverYears(points, today);
        const step = Math.ceil(years.length / MOST_COLUMNS);
        const shown = years.filter(
          (_, index) => (years.length - 1 - index) % step === 0,
        );
        const need = points.at(-1)?.expenses ?? 0;
        return (
          <>
            <AmountSummary
              title={t('When work is optional')}
              isTitleShown={false}
              value={
                crossoverMonth === null
                  ? t('Not yet')
                  : formatMonth(crossoverMonth, 'yyyy')
              }
              detail={
                yearsToCrossover === null
                  ? t('Not within 50 years at this pace')
                  : t('{{count}} years from now, at this pace', {
                      count: Math.round(yearsToCrossover),
                      defaultValue_one: '{{count}} year from now, at this pace',
                    })
              }
            />
            <ColumnChart
              label={t('What your savings pay each month')}
              hue="leaf"
              height={height}
              reference={{
                value: need,
                label: t('You spend {{amount}} a month', {
                  amount: formatAmount(need, { fraction: 'hide' }),
                }),
              }}
              columns={shown.map((point, index) => {
                const year = formatMonth(point.month, 'yyyy');
                const isLast = index === shown.length - 1;
                return {
                  id: year,
                  label: year,
                  axisLabel: index === 0 || isLast ? year : undefined,
                  value: point.investmentIncome,
                  isExpected: point.isProjection && !isLast,
                  isCurrent: isLast,
                };
              })}
            />
          </>
        );
      }}
    </ReportContent>
  );
}
