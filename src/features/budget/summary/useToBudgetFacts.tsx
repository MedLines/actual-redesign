import { useTranslation } from 'react-i18next';

import { HeldField } from './HeldField';

import { type EnvelopeBudgetMonth, useIsReadOnly } from '@/data';
import type { Fact } from '@/design-system';
import { formatMonth, previousMonth } from '@/lib/months';

/** What the amount to budget is made of. */
export function useToBudgetFacts(): (budget: EnvelopeBudgetMonth) => Fact[] {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  return budget => [
    {
      id: 'available',
      label: t('Available funds'),
      value: budget.incomeAvailable,
    },
    {
      id: 'overspent',
      label: t('Overspent in {{month}}', {
        month: formatMonth(previousMonth(budget.month), 'MMM'),
      }),
      value: budget.lastMonthOverspent,
    },
    {
      id: 'budgeted',
      label: t('Budgeted'),
      value: budget.totalBudgeted,
    },
    {
      id: 'held',
      label: t('For next month'),
      // What income holds by itself is turned off at that category.
      value:
        isReadOnly || budget.heldAutomatically > 0 ? (
          budget.forNextMonth
        ) : (
          <HeldField budget={budget} />
        ),
    },
  ];
}
