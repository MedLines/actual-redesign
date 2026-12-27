import { useTranslation } from 'react-i18next';

import type { NewCustomReport, ReportGraphType } from '@/data';

type GraphName = { id: ReportGraphType; label: string };

/** The ways to draw a report, which depend on what it shows. */
export function useGraphNames({
  mode,
  groupBy,
}: Pick<NewCustomReport, 'mode' | 'groupBy'>): GraphName[] {
  const { t } = useTranslation();
  const table: GraphName = { id: 'TableGraph', label: t('Only a table') };
  if (groupBy === 'Interval') {
    return [{ id: 'BarGraph', label: t('Columns') }, table];
  }
  return mode === 'total'
    ? [
        { id: 'BarGraph', label: t('Rows') },
        { id: 'StackedBarGraph', label: t('Columns') },
        { id: 'DonutGraph', label: t('Shares') },
        table,
      ]
    : [
        { id: 'BarGraph', label: t('Small columns') },
        { id: 'StackedBarGraph', label: t('Stacked columns') },
        { id: 'LineGraph', label: t('Lines') },
        { id: 'AreaGraph', label: t('Areas') },
        table,
      ];
}
