import { useTranslation } from 'react-i18next';

import {
  expenseGroups,
  hasPlan,
  incomeGroups,
  shown,
} from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';
import { AddGroupCard } from '../table/AddGroupCard';

import { PhoneExpenseGroup } from './PhoneExpenseGroup';
import { PhoneHeader } from './PhoneHeader';
import { PhoneIncomeGroup } from './PhoneIncomeGroup';
import { PhoneSheets } from './PhoneSheets';
import { PhoneSummary } from './PhoneSummary';
import { SpendingPreview } from './SpendingPreview';

import { type BudgetMonth, useIsReadOnly } from '@/data';
import { PageLayout, PullToRefresh } from '@/design-system';
import { CreditLine } from '@/features/shared';
import { useIsOnlyHere, useSyncNow } from '@/features/sync';

/** The budget of one month on a phone: cards, and sheets for everything else. */
export function PhoneBudget({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { syncNow } = useSyncNow();
  const isOnlyHere = useIsOnlyHere();
  const { showsHidden } = useFolding();
  const page = (
    <PageLayout header={<PhoneHeader />}>
      <PhoneSummary budget={budget} />
      <SpendingPreview budget={budget} />
      {shown(expenseGroups(budget), showsHidden).map(group => (
        <PhoneExpenseGroup
          key={group.id}
          group={group}
          month={budget.month}
          isPlanned={hasPlan(budget)}
        />
      ))}
      {!isReadOnly && <AddGroupCard />}
      {incomeGroups(budget).map(group => (
        <PhoneIncomeGroup
          key={group.id}
          group={group}
          month={budget.month}
          type={budget.type}
        />
      ))}
      <CreditLine />
      <PhoneSheets budget={budget} />
    </PageLayout>
  );
  // A budget to look at has nothing to sync.
  if (isReadOnly) return page;
  return (
    <PullToRefresh
      label={isOnlyHere ? t('Already saved') : t('Syncing')}
      onRefresh={syncNow}
    >
      {page}
    </PullToRefresh>
  );
}
