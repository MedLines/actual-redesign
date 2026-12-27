import { createMemoryStorage, createSampleBudgetSource } from '..';
import type { BudgetSource } from '../../BudgetSource';

/** An empty budget for a test, kept in memory only. */
export async function openEmptySample(): Promise<BudgetSource> {
  const source = createSampleBudgetSource({
    budget: 'empty',
    storage: createMemoryStorage(),
  });
  await source.createBudget({ name: 'Test budget' });
  return source;
}
