import { useTranslation } from 'react-i18next';

import { BudgetHeader } from './BudgetHeader';
import { CategoryPanel } from './category/CategoryPanel';
import { BudgetDialogs } from './dialogs/BudgetDialogs';
import { PhoneBudget } from './phone/PhoneBudget';
import { useMonthKeys } from './shared/useMonthKeys';
import { useShownBudgets } from './shared/useShownBudgets';
import { useShownMonths } from './shared/useShownMonths';
import { SpendingCard } from './spending/SpendingCard';
import { BudgetSummary } from './summary/BudgetSummary';
import { BudgetTable } from './table/BudgetTable';

import {
  Card,
  EmptyState,
  PageLayout,
  SkeletonRows,
  useIsPhone,
} from '@/design-system';
import { CreditLine } from '@/features/shared';

/** What every category gets, what was spent and what is left, month by month. */
export function BudgetPage() {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { months, month, error: monthsError } = useShownMonths();
  const shownMonths = isPhone ? [month] : months;
  const { budgets, error } = useShownBudgets(shownMonths);
  const budget = budgets.find(each => each.month === month) ?? budgets[0];
  useMonthKeys();

  if (error ?? monthsError) {
    return (
      <PageLayout header={<BudgetHeader />}>
        <Card>
          <EmptyState
            icon="alert"
            hue="red"
            title={t('The budget did not open')}
          >
            {t('Reload the page to try again.')}
          </EmptyState>
        </Card>
      </PageLayout>
    );
  }

  if (isPhone) {
    return budget ? (
      <>
        <PhoneBudget budget={budget} />
        <CategoryPanel budget={budget} />
        <BudgetDialogs />
      </>
    ) : null;
  }

  return (
    <PageLayout
      header={<BudgetHeader />}
      side={
        budget &&
        budgets.length === 1 && (
          <>
            <Card>
              <BudgetSummary budget={budget} />
            </Card>
            <SpendingCard budget={budget} />
          </>
        )
      }
    >
      {!budget && (
        <Card inset="list">
          <SkeletonRows label={t('Loading the budget')} hasHeader count={8} />
        </Card>
      )}
      {budget && (
        <>
          <BudgetTable budgets={budgets} budget={budget} />
          <CreditLine />
          <CategoryPanel budget={budget} />
          <BudgetDialogs />
        </>
      )}
    </PageLayout>
  );
}
