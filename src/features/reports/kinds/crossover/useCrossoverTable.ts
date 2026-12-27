import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';

import { crossoverYears } from './crossoverYears';

import { type CrossoverMeta, useCrossover, useDates } from '@/data';
import { formatMonth } from '@/lib/months';

export function useCrossoverTable(
  meta: CrossoverMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const { today } = useDates();
  const { data: report } = useCrossover(meta);
  if (!report) return undefined;
  return {
    label: t('What your savings pay each month'),
    columns: [
      { id: 'year', label: t('Year') },
      { id: 'savings', label: t('Savings'), isWideOnly: true },
      { id: 'income', label: t('Pays a month') },
      { id: 'expenses', label: t('You spend') },
    ],
    rows: crossoverYears(report.points, today).map(point => ({
      id: point.month,
      cells: {
        year: { text: formatMonth(point.month, 'yyyy') },
        savings: { amount: point.savings },
        income: { amount: point.investmentIncome },
        expenses: { amount: point.expenses },
      },
    })),
  };
}
