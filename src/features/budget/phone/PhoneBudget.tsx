import { useTranslation } from 'react-i18next';

import {
  expenseGroups,
  hasPlan,
  incomeGroups,
  shown,
} from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';
import { AddGroupCard } from '../table/AddGroupCard';
import { BudgetViewMenu } from '../views/BudgetViewMenu';
import { onlyCategories } from '../views/budgetViews';
import { EmptyView } from '../views/EmptyView';
import { useBudgetView } from '../views/useBudgetView';
import { useViewNames } from '../views/useViewNames';

import { PhoneExpenseGroup } from './PhoneExpenseGroup';
import { PhoneHeader } from './PhoneHeader';
import { PhoneIncomeGroup } from './PhoneIncomeGroup';
import { PhoneSheets } from './PhoneSheets';
import { PhoneSummary } from './PhoneSummary';
import { SpendingPreview } from './SpendingPreview';

import type { BudgetMonth } from '@/data';
import { Button, Inline, PageLayout, PullToRefresh } from '@/design-system';
import { useIsOnlyHere, useSyncNow } from '@/features/sync';
import { formatMonth } from '@/lib/months';

/** The budget of one month on a phone: cards, and sheets for everything else. */
export function PhoneBudget({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const { syncNow } = useSyncNow();
  const isOnlyHere = useIsOnlyHere();
  const { showsHidden } = useFolding();
  const { view, ids } = useBudgetView(budget);
  const names = useViewNames(formatMonth(budget.month, 'MMMM'));
  const chosen = view ? onlyCategories(budget, ids) : budget;
  const page = (
    <PageLayout header={<PhoneHeader />}>
      <PhoneSummary budget={budget} />
      <SpendingPreview budget={budget} />
      <Inline>
        <BudgetViewMenu
          budget={budget}
          trigger={
            <Button size="small" icon="filter" endIcon="chevron-down">
              {view ? names[view].name : t('All categories')}
            </Button>
          }
        />
      </Inline>
      {view && ids.size === 0 && <EmptyView budget={budget} view={view} />}
      {shown(expenseGroups(chosen), showsHidden).map(group => (
        <PhoneExpenseGroup
          key={group.id}
          group={group}
          month={budget.month}
          isPlanned={hasPlan(budget)}
          isInView={view !== null}
        />
      ))}
      {!view && <AddGroupCard />}
      {incomeGroups(chosen).map(group => (
        <PhoneIncomeGroup
          key={group.id}
          group={group}
          month={budget.month}
          type={budget.type}
        />
      ))}
      <PhoneSheets budget={budget} />
    </PageLayout>
  );
  return (
    <PullToRefresh
      label={isOnlyHere ? t('Already saved') : t('Syncing')}
      onRefresh={syncNow}
    >
      {page}
    </PullToRefresh>
  );
}
