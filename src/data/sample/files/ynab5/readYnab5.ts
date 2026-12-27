import { invalidFile, isListOfObjects, readJsonObject } from '../readJson';

import type { Ynab5Budget } from './types';

const requiredLists = [
  'accounts',
  'payees',
  'category_groups',
  'categories',
  'months',
  'transactions',
];

const optionalLists = {
  payee_locations: [],
  subtransactions: [],
  scheduled_transactions: [],
  scheduled_subtransactions: [],
};

function isBudget(value: object): value is Ynab5Budget {
  const parts = new Map(Object.entries(value));
  const months: unknown = parts.get('months');
  return (
    [...requiredLists, ...Object.keys(optionalLists)].every(key =>
      isListOfObjects(parts.get(key)),
    ) &&
    isListOfObjects(months) &&
    months.every(
      month => 'categories' in month && isListOfObjects(month.categories),
    )
  );
}

const inside = (value: unknown, key: string): object | null => {
  if (typeof value !== 'object' || value === null) return null;
  const inner: unknown = new Map(Object.entries(value)).get(key);
  return typeof inner === 'object' ? inner : null;
};

/**
 * Finds the budget in an answer of the YNAB API, which calls it `plan` and used
 * to call it `budget`. Follows parseFile in Actual's
 * packages/loot-core/src/server/importers/ynab5.ts.
 */
export function readYnab5(input: Uint8Array): Ynab5Budget {
  const file = readJsonObject(input);
  const data = inside(file, 'data') ?? file;
  const found = inside(data, 'plan') ?? inside(data, 'budget') ?? data;
  const budget = { ...optionalLists, ...found };
  if (!isBudget(budget)) throw invalidFile();
  return budget;
}
