import { useEffect } from 'react';

import { useCurrentBudget, useServerActions } from '@/data';

/** Gets what other devices changed as soon as a budget is open. */
export function useSyncOnOpen() {
  const { data: budget } = useCurrentBudget();
  const { sync } = useServerActions();
  const budgetId = budget?.id;
  useEffect(() => {
    if (!budgetId) return;
    // The state of the sync tells the person what went wrong.
    sync().catch(() => undefined);
  }, [budgetId, sync]);
}
