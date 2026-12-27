import { useToBudgetFacts } from './useToBudgetFacts';
import { useTrackingFacts } from './useTrackingFacts';

import type { BudgetMonth } from '@/data';
import type { Fact } from '@/design-system';

/** What the lead amount of a month is made of. */
export function useMonthFacts(budget: BudgetMonth): Fact[] {
  const toBudgetFacts = useToBudgetFacts();
  const trackingFacts = useTrackingFacts();
  return budget.type === 'envelope'
    ? toBudgetFacts(budget)
    : trackingFacts(budget);
}
