import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';
import { useIntervalAxis } from '../../shared/useIntervalAxis';
import { useOpenPath } from '../../shared/useOpenPath';
import { usePeriodNames } from '../../shared/usePeriodNames';

import { cashFlowPart } from './cashFlowPart';
import { CashFlowTotals } from './CashFlowTotals';

import { type CashFlowMeta, useCashFlow } from '@/data';
import {
  AmountSummary,
  ChartLegend,
  InOutChart,
  useFormat,
} from '@/design-system';

/** What came in and went out, each month or each day. */
export function CashFlowView({
  meta,
  size,
  isNarrow,
}: ReportViewProps<CashFlowMeta>) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { describe } = usePeriodNames();
  const axisOf = useIntervalAxis(isNarrow);
  const height = useChartHeight(size);
  const openPath = useOpenPath();
  const query = useCashFlow(meta);
  const whole = (amount: number) =>
    formatAmount(Math.abs(amount), { fraction: 'hide' });

  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={({ points }) =>
        points.every(
          ({ income, expenses, transfers }) =>
            !income && !expenses && !transfers,
        )
      }
      emptyText={t('Months line up here as money moves.')}
    >
      {report => {
        const { points, interval } = report;
        const names = axisOf(
          points.map(point => point.interval),
          interval,
        );
        const isPage = size === 'page';
        const shown = isPage ? report : (points.at(-1) ?? report);
        return (
          <>
            <AmountSummary
              title={t('Net')}
              isTitleShown={false}
              // A card names what came in and went out, so it adds up those two.
              value={
                shown.income + shown.expenses + (isPage ? shown.transfers : 0)
              }
              sign="always"
              tone="negative"
              detail={
                isPage
                  ? t('Net, {{period}}', {
                      period: describe(meta.timeFrame, 'inSentence'),
                    })
                  : t('{{income}} in and {{expenses}} out in {{period}}', {
                      income: whole(shown.income),
                      expenses: whole(shown.expenses),
                      period: names.at(-1)?.label ?? '',
                    })
              }
              end={isPage && <CashFlowTotals report={report} filters={meta} />}
            />
            <InOutChart
              label={t('Money in and out over time')}
              names={{
                income: t('Income'),
                expenses: t('Expenses'),
                transfers: t('Transfers'),
                balance: t('Balance'),
              }}
              height={height}
              months={points.map((point, index) => ({
                id: point.interval,
                label: names[index]?.label ?? '',
                axisLabel: names[index]?.axisLabel ?? '',
                income: point.income,
                expenses: -point.expenses,
                transfers: point.transfers,
                balance: meta.showBalance ? point.balance : undefined,
                isCurrent: index === points.length - 1,
              }))}
              onSelect={(start, part) =>
                openPath(cashFlowPart({ filters: meta, part, start }))
              }
            />
            {isPage && meta.showBalance && (
              <ChartLegend
                items={[
                  {
                    id: 'balance',
                    label: t('Balance'),
                    hue: 'gray',
                    look: 'line',
                  },
                ]}
              />
            )}
          </>
        );
      }}
    </ReportContent>
  );
}
