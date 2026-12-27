import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';
import { useOpenPath } from '../../shared/useOpenPath';

import { type SpendingSplit, useSpendingByPart } from './useSpendingByPart';
import { useSpendingNames } from './useSpendingNames';

import {
  type SpendingMeta,
  type SpendingReport,
  useDates,
  useSpending,
} from '@/data';
import { AmountSummary, BarList } from '@/design-system';
import { formatDay } from '@/lib/dates';
import { monthOf } from '@/lib/months';

/** How many bars a card has room for. */
const BARS_ON_A_CARD = 5;

type SpendingViewProps = ReportViewProps<SpendingMeta> & {
  split?: SpendingSplit;
};

/** What was spent this month, beside another month, the budget or an average. */
export function SpendingView({
  meta,
  size,
  split = 'group',
}: SpendingViewProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const namesOf = useSpendingNames();
  const openPath = useOpenPath();
  const height = useChartHeight(size);
  const query = useSpending(meta);
  const parts = useSpendingByPart(meta, query.data, split);

  const explain = (report: SpendingReport): string => {
    const { mode, difference } = report;
    const isMore = difference < 0;
    if (mode === 'budget') {
      return isMore ? t('more than budgeted') : t('less than budgeted');
    }
    const month = namesOf(report).comparedWith;
    if (report.month !== monthOf(today)) {
      if (mode === 'average') {
        return isMore ? t('more than the average') : t('less than the average');
      }
      return isMore
        ? t('more than {{month}}', { month })
        : t('less than {{month}}', { month });
    }
    const values = { month, day: formatDay(today, 'do') };
    if (mode === 'average') {
      return isMore
        ? t('more than the average by the {{day}}', values)
        : t('less than the average by the {{day}}', values);
    }
    return isMore
      ? t('more than {{month}} by the {{day}}', values)
      : t('less than {{month}} by the {{day}}', values);
  };

  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={() => parts.length === 0}
      emptyText={t('Two months of spending are needed here.')}
    >
      {report => (
        <>
          <AmountSummary
            title={t('Difference')}
            isTitleShown={false}
            value={Math.abs(report.difference)}
            detail={explain(report)}
          />
          <BarList
            label={t('Spending compared')}
            height={height === 'fill' ? 'fill' : undefined}
            items={parts
              .slice(0, size === 'card' ? BARS_ON_A_CARD : undefined)
              .map(part => ({
                id: part.id,
                label: part.label,
                hue: part.hue,
                value: part.spent,
                marker: part.comparedWith,
              }))}
            markerLabel={
              size === 'page' ? namesOf(report).comparedWith : undefined
            }
            onSelect={id => openPath(parts.find(part => part.id === id)?.href)}
          />
        </>
      )}
    </ReportContent>
  );
}
