import { useState } from 'react';

import { type BudgetMonth, useBudgetMonth } from '@/data';

/**
 * The budgets of one to three months, in the order they show. While other
 * months load it still gives the ones before, and nothing the first time.
 */
export function useShownBudgets(months: readonly string[]) {
  const [first = '', second = first, third = first] = months;
  const reads = [
    useBudgetMonth(first),
    useBudgetMonth(second),
    useBudgetMonth(third),
  ].slice(0, months.length);
  const [shown, setShown] = useState<readonly BudgetMonth[]>([]);

  const ready = reads.flatMap(({ data }, index) =>
    data && data.month === months[index] ? [data] : [],
  );
  const isNew =
    ready.length === reads.length &&
    (ready.length !== shown.length ||
      ready.some((budget, index) => budget !== shown[index]));
  if (isNew) setShown(ready);

  return {
    budgets: isNew ? ready : shown,
    error: reads.find(({ error }) => error)?.error ?? null,
  };
}
