import { useTranslation } from 'react-i18next';

import { isMonthOver } from './useLeadAmount';

import { type TrackingBudgetMonth, useDates } from '@/data';
import { type Fact, useFormat } from '@/design-system';

/** What came in and went out, each against its plan. */
export function useTrackingFacts(): (budget: TrackingBudgetMonth) => Fact[] {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { today } = useDates();
  const ofPlanned = (value: number, planned: number) =>
    t('{{amount}} of {{planned}}', {
      amount: formatAmount(value, { fraction: 'hide' }),
      planned: formatAmount(planned, { fraction: 'hide' }),
    });

  return budget => [
    {
      id: 'income',
      label: t('Income'),
      value: ofPlanned(budget.totalIncome, budget.budgetedIncome),
    },
    {
      id: 'expenses',
      label: t('Expenses'),
      value: ofPlanned(0 - budget.totalSpent, budget.totalBudgeted),
    },
    isMonthOver(budget.month, today)
      ? {
          id: 'difference',
          label: t('Compared with the plan'),
          value: budget.savings - budget.projectedSavings,
        }
      : { id: 'saved', label: t('Saved so far'), value: budget.savings },
  ];
}
