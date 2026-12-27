import { readZip, type ZipEntry } from '../../../zip';
import { invalidFile, isListOfObjects, readJsonObject } from '../readJson';

import type { Ynab4Budget } from './types';

const lists = [
  'accounts',
  'masterCategories',
  'payees',
  'transactions',
  'monthlyBudgets',
];

function isBudget(value: object): value is Ynab4Budget {
  const parts = new Map(Object.entries(value));
  return lists.every(key => isListOfObjects(parts.get(key)));
}

/** How many changes a device knows of, from a text such as `A-120,B-34`. */
function countChanges(knowledge: unknown): number {
  return String(knowledge)
    .split(',')
    .reduce((total, version) => total + Number(version.split('-')[1] ?? 0), 0);
}

/** The folder of the device whose copy of the budget is complete and newest. */
function newestDevice(entries: readonly ZipEntry[], folder: string): string {
  const [newest] = entries
    .filter(
      ({ name }) =>
        name.startsWith(`${folder}/devices/`) && !name.endsWith('/'),
    )
    .map(({ bytes }) => readJsonObject(bytes))
    .filter(({ hasFullKnowledge }) => hasFullKnowledge)
    .sort((a, b) => countChanges(b.knowledge) - countChanges(a.knowledge));
  if (typeof newest?.deviceGUID !== 'string') throw invalidFile();
  return newest.deviceGUID;
}

/**
 * Finds the budget in a zipped `.ynab4` folder. Follows parseFile in Actual's
 * packages/loot-core/src/server/importers/ynab4.ts.
 */
export async function readYnab4(input: Uint8Array): Promise<Ynab4Budget> {
  const entries = await readZip(input);
  const read = (path: string) => {
    const entry = entries.find(({ name }) => name === path);
    if (!entry) throw invalidFile();
    return readJsonObject(entry.bytes);
  };
  const root = entries[0]?.name.match(/[^/]*\.ynab4\//)?.[0] ?? '';
  const { relativeDataFolderName } = read(`${root}Budget.ymeta`);
  const folder = `${root}${String(relativeDataFolderName).replace(/^\/|\/$/g, '')}`;
  const budget = read(
    `${folder}/${newestDevice(entries, folder)}/Budget.yfull`,
  );
  if (!isBudget(budget)) throw invalidFile();
  return budget;
}

/** `Home~51938D82.ynab4.zip` is the budget `Home`. */
export function ynab4BudgetName(filename: string): string {
  return filename.replace(/\.zip$/i, '').replace(/(~.*)?(\.ynab4)?$/i, '');
}
