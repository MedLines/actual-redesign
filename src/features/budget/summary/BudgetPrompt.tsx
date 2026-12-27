import { useTranslation } from 'react-i18next';

import { hasPlan, plannedExpenses } from '../shared/budgetMonth';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import { OverspentNotice } from './OverspentNotice';
import { UncategorizedNotice } from './UncategorizedNotice';
import { useOverspent } from './useOverspent';
import { useUncategorized } from './useUncategorized';

import { type BudgetMonth, useBudgetMonth, useIsReadOnly } from '@/data';
import { Button, Notice } from '@/design-system';
import { formatMonth, previousMonth } from '@/lib/months';

/** The one thing in this month that asks for attention most, on one line. */
export function BudgetPrompt({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { month } = budget;
  const overspent = useOverspent(budget);
  const { data: lastMonth } = useBudgetMonth(previousMonth(month));
  const uncategorized = useUncategorized(month);
  const { fillMonth } = useBudgetAmounts(month);

  if (overspent.length > 0) {
    return <OverspentNotice budget={budget} overspent={overspent} />;
  }

  if (uncategorized) {
    return <UncategorizedNotice month={month} list={uncategorized} />;
  }

  const earlier = lastMonth ? plannedExpenses(lastMonth) : 0;
  if (!isReadOnly && plannedExpenses(budget) === 0 && earlier !== 0) {
    return (
      <Notice
        look="calm"
        amount={earlier}
        action={
          <Button
            size="small"
            onPress={() => void fillMonth('copy-last-month')}
          >
            {t('Use it')}
          </Button>
        }
      >
        {t("{{month}}'s budget", {
          month: formatMonth(previousMonth(month), 'MMMM'),
        })}
      </Notice>
    );
  }

  if (budget.type === 'envelope' && budget.toBudget < 0) {
    return (
      <Notice look="calm" icon="alert">
        {t('More is budgeted than you have')}
      </Notice>
    );
  }
  if (!hasPlan(budget)) {
    return <Notice look="calm">{t('Nothing is budgeted yet')}</Notice>;
  }
  return (
    <Notice look="calm" icon="check">
      {t('Nothing is overspent')}
    </Notice>
  );
}
