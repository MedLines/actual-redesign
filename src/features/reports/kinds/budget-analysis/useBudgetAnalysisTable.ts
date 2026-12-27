import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';
import { transactionsBehind } from '../../shared/transactionsBehind';
import { useMonthName } from '../../shared/useMonthName';

import { type BudgetAnalysisMeta, useBudgetAnalysis } from '@/data';

export function useBudgetAnalysisTable(
  meta: BudgetAnalysisMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const monthName = useMonthName();
  const { data: report } = useBudgetAnalysis(meta);
  if (!report) return undefined;

  const { points } = report;
  const hasOverspending = points.some(point => point.overspendingAdjustment);
  const isUnused = points.every(
    ({ budgeted, spent, balance }) => !budgeted && !spent && !balance,
  );
  return {
    label: t('Budgeted and spent each month'),
    columns: [
      { id: 'month', label: t('Month') },
      { id: 'budgeted', label: t('Budgeted') },
      { id: 'spent', label: t('Spent') },
      ...(hasOverspending
        ? [
            {
              id: 'overspending',
              label: t('Overspent before'),
              isWideOnly: true,
            },
          ]
        : []),
      ...(meta.showBalance === false
        ? []
        : [{ id: 'balance', label: t('Balance') }]),
    ],
    rows: (isUnused ? [] : points.toReversed()).map(point => ({
      id: point.month,
      cells: {
        month: { text: monthName(point.month) },
        budgeted: { amount: point.budgeted },
        spent: {
          amount: -point.spent,
          href: transactionsBehind({ filters: meta, start: point.month }),
        },
        overspending: { amount: point.overspendingAdjustment },
        balance: { amount: point.balance },
      },
    })),
  };
}
