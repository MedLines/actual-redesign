import { useTranslation } from 'react-i18next';

import type { BudgetView } from './budgetViews';
import { useBudgetView } from './useBudgetView';
import { useViewNames } from './useViewNames';

import type { BudgetMonth } from '@/data';
import { Button, Card, EmptyState } from '@/design-system';
import { formatMonth } from '@/lib/months';

/** In place of the groups, when no category belongs to the view. */
export function EmptyView({
  budget,
  view,
}: {
  budget: BudgetMonth;
  view: BudgetView;
}) {
  const { t } = useTranslation();
  const { setView } = useBudgetView(budget);
  const names = useViewNames(formatMonth(budget.month, 'MMMM'));
  return (
    <Card>
      <EmptyState
        action={
          <Button onPress={() => setView(null)}>
            {t('Show all categories')}
          </Button>
        }
      >
        {names[view].empty}
      </EmptyState>
    </Card>
  );
}
