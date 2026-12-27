import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { transactionsBehind } from '../../shared/transactionsBehind';
import { useChartHeight } from '../../shared/useChartHeight';
import { useMonthName } from '../../shared/useMonthName';
import { useOpenPath } from '../../shared/useOpenPath';

import { BudgetLines } from './BudgetLines';

import { type BudgetAnalysisMeta, useBudgetAnalysis } from '@/data';
import { AmountSummary, BarList, useFormat } from '@/design-system';

/** How many months a card has room for. */
const MONTHS_ON_A_CARD = 4;

/** What was budgeted and spent each month, and what is left. */
export function BudgetAnalysisView({
  meta,
  size,
  isNarrow,
}: ReportViewProps<BudgetAnalysisMeta>) {
  const { t } = useTranslation();
  const monthName = useMonthName();
  const { formatAmount } = useFormat();
  const height = useChartHeight(size);
  const openPath = useOpenPath();
  const query = useBudgetAnalysis(meta);

  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={({ points }) => points.every(({ budgeted }) => budgeted === 0)}
      emptyText={t('Give your categories a budget first.')}
    >
      {({ points }) => {
        const last = points.at(-1);
        const left = (last?.budgeted ?? 0) + (last?.spent ?? 0);
        const budgeted = {
          amount: formatAmount(last?.budgeted ?? 0, { fraction: 'hide' }),
          month: monthName(last?.month ?? ''),
        };
        const shown = points
          .filter(({ budgeted, spent }) => budgeted !== 0 || spent !== 0)
          .slice(size === 'card' ? -MONTHS_ON_A_CARD : 0);
        return (
          <>
            <AmountSummary
              title={t('Left of the budget')}
              isTitleShown={false}
              value={Math.abs(left)}
              detail={
                left < 0
                  ? t('over the {{amount}} budgeted for {{month}}', budgeted)
                  : t('left of the {{amount}} budgeted for {{month}}', budgeted)
              }
            />
            {meta.graphType === 'Line' ? (
              <BudgetLines
                points={points}
                hasBalance={meta.showBalance ?? true}
                height={height}
                isNarrow={isNarrow}
              />
            ) : (
              <BarList
                label={t('Budgeted and spent each month')}
                kind="progress"
                height={height === 'fill' ? 'fill' : undefined}
                items={shown.map(point => ({
                  id: point.month,
                  label: monthName(point.month),
                  hue: 'plum',
                  value: -point.spent,
                  of: point.budgeted,
                }))}
                ofLabel={
                  isNarrow
                    ? undefined
                    : amount => (
                        <>
                          {t('of')} {amount}
                        </>
                      )
                }
                onSelect={start =>
                  openPath(transactionsBehind({ filters: meta, start }))
                }
              />
            )}
          </>
        );
      }}
    </ReportContent>
  );
}
