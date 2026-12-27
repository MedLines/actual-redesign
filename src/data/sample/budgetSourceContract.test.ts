import { describeBudgetSource } from '../testing/budgetSourceContract';

import { createMemoryStorage, createSampleBudgetSource } from '.';

describeBudgetSource('The sample', async () => {
  const source = createSampleBudgetSource({
    budget: 'empty',
    storage: createMemoryStorage(),
  });
  await source.createBudget({ name: 'Test budget' });
  return source;
});
