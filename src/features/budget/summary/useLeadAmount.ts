import { useTranslation } from 'react-i18next';

import { type BudgetMonth, useDates } from '@/data';
import { monthOf } from '@/lib/months';

/** The amount a month is about: what is left to budget, or what it saves. */
export function useLeadAmount(budget: BudgetMonth): {
  title: string;
  amount: number;
} {
  const { t } = useTranslation();
  const { today } = useDates();
  if (budget.type === 'envelope') {
    return {
      title: budget.toBudget < 0 ? t('Overbudgeted') : t('To Budget'),
      amount: budget.toBudget,
    };
  }
  if (!isMonthOver(budget.month, today)) {
    return { title: t('Projected savings'), amount: budget.projectedSavings };
  }
  return {
    title: budget.savings < 0 ? t('Overspent') : t('Saved'),
    amount: budget.savings,
  };
}

export function isMonthOver(month: string, today: string): boolean {
  return month < monthOf(today);
}
