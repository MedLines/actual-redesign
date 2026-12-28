import { expect } from 'vitest';

import type { BudgetSource, ChangeListener } from '../BudgetSource';
import { emptyDocument } from '../sample/document';
import { DocumentStore } from '../sample/DocumentStore';
import { createMemoryStorage } from '../sample/storage';
import type { BudgetMonth, SyncedPreferences } from '../types';

import { answerFromDocument } from './answerFromDocument';
import { createActualBudgetSource } from './createActualBudgetSource';
import type { Engine } from './engine';
import { readActualBudget } from './reading/document';
import { readEngineMonth, readOpenMonth } from './readMonth';
import { writes } from './writing/allWrites';
import { usualPreferences } from './writing/preferences';

import { fromDate } from '@/lib/dates';

type Reader = Pick<
  BudgetSource,
  keyof ReturnType<typeof answerFromDocument> | 'getPreferences'
>;

type Shown = { months: BudgetMonth[] } & Awaited<ReturnType<typeof everything>>;

async function everything(source: Reader) {
  return {
    accounts: await source.getAccounts(),
    accountGroups: await source.getAccountGroups(),
    categoryGroups: await source.getCategoryGroups(),
    transactions: await source.getTransactions(),
    payees: await source.getPayees(),
    rules: await source.getRules(),
    schedules: await source.getSchedules(),
    tags: await source.getTags(),
    notes: await source.getNotes(),
    filters: await source.getFilters(),
    reports: await source.getCustomReports(),
    pages: await source.getDashboardPages(),
    widgets: await source.getDashboardWidgets(),
    preferences: await source.getPreferences(),
  };
}

/** Without the ones that say what Actual does anyway, as those can stay behind. */
function chosen(preferences: SyncedPreferences) {
  const usual = new Map(Object.entries(usualPreferences));
  return Object.fromEntries(
    Object.entries(preferences).filter(
      ([id, value]) => usual.get(id) !== value,
    ),
  );
}

/** Every month as Actual has it now, and everything else read from the start. */
async function readAgain(engine: Engine, today: string) {
  const budget = await readActualBudget(engine);
  const store = new DocumentStore(emptyDocument, { today });
  store.replace(budget.document);
  const reader = answerFromDocument(store);
  const months: unknown[] = [];
  for (const month of budget.months) {
    const actual = await readEngineMonth(engine, budget, month);
    const ours = readOpenMonth(budget, month, today);
    if (ours) expect(ours).toEqual(actual);
    months.push(actual);
  }
  return {
    months,
    ...(await everything({
      ...reader,
      getPreferences: async () => budget.document.preferences,
    })),
  };
}

type CheckedOptions = {
  engine: Engine;
  file: Uint8Array;
  /** Also takes every change back and makes it again. */
  undoes?: boolean;
};

/**
 * Opens a budget file and, after each change, reads it all from Actual again to
 * see that the screens show the same.
 */
export async function openCheckedBudget({
  engine,
  file,
  undoes = false,
}: CheckedOptions): Promise<BudgetSource> {
  const today = fromDate(new Date());
  const actual = createActualBudgetSource({
    ...{ today, storage: createMemoryStorage(), locks: undefined },
    loadEngine: async () => engine,
  });
  await actual.import(file, 'test.zip');
  const { source } = actual;

  const shown = async () => {
    await actual.settle();
    const months: BudgetMonth[] = [];
    for (const month of await source.getBudgetMonths()) {
      months.push(await source.getBudgetMonth(month));
    }
    return { months, ...(await everything(source)) };
  };
  /** Actual keeps the months a change made, also once it is taken back. */
  const checkBack = async (name: string, expected: Shown) => {
    const { months, preferences, ...rest } = await check(name);
    const known = new Set(expected.months.map(({ month }) => month));
    const same = months.filter(({ month }) => known.has(month));
    expect({
      ...{ months: same, ...rest },
      preferences: chosen(preferences),
    }).toEqual({ ...expected, preferences: chosen(expected.preferences) });
  };
  const check = async (name: string) => {
    const now = await shown();
    expect(await source.getSaveState(), `${name} is saved`).toBe('saved');
    expect(now, `after ${name}`).toEqual(await readAgain(engine, today));
    return now;
  };

  const { batchBudgetUpdates } = source;
  let isInBatch = false;
  let isGoingBack = false;
  const checked = async (
    name: string,
    write: () => Promise<unknown>,
    hasNoStep = false,
  ) => {
    if (isInBatch) return write();
    const before = undoes ? await shown() : null;
    const answer = await write();
    const after = await check(name);
    if (!before || hasNoStep) return answer;
    if (JSON.stringify(before) === JSON.stringify(after)) return answer;
    isGoingBack = true;
    await source.undo();
    await checkBack(`undo of ${name}`, before);
    await source.redo();
    await checkBack(`redo of ${name}`, after);
    isGoingBack = false;
    return answer;
  };

  return new Proxy(source, {
    get(_, name: string) {
      if (name === 'subscribe') {
        return (listener: ChangeListener) =>
          actual.subscribe(kinds => {
            if (!isGoingBack) listener(kinds);
          });
      }
      if (name === 'batchBudgetUpdates') {
        return (update: () => Promise<void>) =>
          checked(name, async () => {
            isInBatch = true;
            try {
              await batchBudgetUpdates(update);
            } finally {
              isInBatch = false;
            }
          });
      }
      if (name === 'setPreference') {
        return async (id: string, value: string | undefined) => {
          if (id !== 'budgetType') {
            await checked(name, () =>
              source.setPreference(id as never, value as never),
            );
            return;
          }
          // Ours refuses this. Actual itself makes it another kind of budget.
          await engine.send('preferences/save', { id, value });
          await actual.open(actual.openId ?? '');
        };
      }
      if (!Object.hasOwn(writes, name)) return Reflect.get(source, name);
      const write = Reflect.get(source, name) as (
        ...args: unknown[]
      ) => Promise<unknown>;
      const { hasNoStep } = writes[name as keyof typeof writes] as {
        hasNoStep?: boolean;
      };
      return (...args: unknown[]) =>
        checked(name, () => write(...args), hasNoStep);
    },
  }) as unknown as BudgetSource;
}

/** An empty budget as Actual makes it, as an exported file. */
export async function makeEmptyFile(engine: Engine): Promise<Uint8Array> {
  await engine.send('create-budget', { budgetName: 'Empty' });
  return engine.exportBudget();
}
