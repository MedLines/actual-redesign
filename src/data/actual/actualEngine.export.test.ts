// @vitest-environment node
import { expect, it } from 'vitest';

import type { BudgetSource } from '../BudgetSource';
import { setUpBudget } from '../testing/contract/testBudget';

import { makeEmptyFile, openCheckedBudget } from './openCheckedBudget';
import { startNodeEngine } from './startNodeEngine';

async function readAll(source: BudgetSource) {
  const months = [];
  for (const month of await source.getBudgetMonths()) {
    months.push(await source.getBudgetMonth(month));
  }
  return {
    months,
    accounts: await source.getAccounts(),
    transactions: await source.getTransactions(),
    categories: await source.getCategoryGroups(),
    payees: await source.getPayees(),
    notes: await source.getNotes(),
    preferences: await source.getPreferences(),
  };
}

it('exports the changes, and opens them again as they were', async () => {
  const engine = await startNodeEngine();
  const file = await makeEmptyFile(engine);
  const { source, month, food, checking, today } = await setUpBudget(() =>
    openCheckedBudget({ engine, file }),
  );
  await source.setBudgetAmount(month, food, 4321);
  await source.addTransactions(checking, [
    { date: today, amount: -1999, category: food, notes: 'Lunch' },
  ]);
  await source.updateNote(food, 'Less *out*');
  await source.setPreference('hideFraction', 'true');
  const before = await readAll(source);

  const exported = await source.exportBudget();
  const again = await openCheckedBudget({ engine, file: exported });

  expect(await readAll(again)).toEqual(before);
  expect(before.preferences.hideFraction).toBe('true');
});
