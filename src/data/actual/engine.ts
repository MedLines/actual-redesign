import type * as ActualApi from '@actual-app/api';

import { BudgetSourceError } from '../BudgetSourceError';
import type { DeletedImport } from '../sample/document';

import type {
  EngineBudgetMonth,
  EngineRule,
  EngineTables,
  EngineTag,
} from './engineTypes';

/** Asks Actual's own code by the name of what it can do. */
export type Send = Awaited<ReturnType<typeof ActualApi.init>>['send'];

export type BudgetedAmount = {
  month: string;
  category: string;
  amount: number;
};

/** What is asked of Actual's own code, `@actual-app/api`. */
export interface Engine {
  /** Keeps the file in this browser, opens it and returns its id here. */
  importBudget(bytes: Uint8Array, filename: string): Promise<string>;
  loadBudget(id: string): Promise<void>;
  closeBudget(): Promise<void>;
  /** Takes the budget out of the browser. */
  deleteBudget(id: string): Promise<void>;
  /** The names of the budgets in this browser, by id. */
  getBudgetNames(): Promise<Map<string, string>>;
  exportBudget(): Promise<Uint8Array>;
  /** Every row in the order Actual shows them, without the deleted ones. */
  readTable<Name extends keyof EngineTables>(
    name: Name,
  ): Promise<EngineTables[Name][]>;
  getRules(): Promise<EngineRule[]>;
  getTags(): Promise<EngineTag[]>;
  getBudgetMonths(): Promise<string[]>;
  getBudgetMonth(month: string): Promise<EngineBudgetMonth>;
  /** What is held by hand for the month after each of these. */
  readHeld(months: readonly string[]): Promise<Record<string, number>>;
  /** What was imported and then deleted, so it does not come in again. */
  readDeletedImports(): Promise<DeletedImport[]>;
  /** Sets many amounts at once. Actual keeps no step to undo for them. */
  setBudgetAmounts(amounts: readonly BudgetedAmount[]): Promise<void>;
  send: Send;
}

const refusedFiles = [
  'not-zip-file',
  'invalid-zip-file',
  'invalid-meta-file',
  'zip-too-large',
];

/** Says so when the file is something else, or damaged. */
function importProblem(error: unknown): unknown {
  const message = error instanceof Error ? error.message : String(error);
  // A damaged database has no name of its own.
  const isRefused = [...refusedFiles, 'internal-error'].some(code =>
    message.includes(code),
  );
  return isRefused
    ? new BudgetSourceError('invalid-file', 'This is not a budget of Actual')
    : error;
}

type Api = typeof ActualApi;

/** Where a month keeps what is held for the next one. */
const HELD_CELL = '!buffered';

export function createEngine(api: Api, send: Send): Engine {
  return {
    send,
    async importBudget(bytes, filename) {
      try {
        const options = { type: 'actual', filename } as const;
        const { id } = await api.importBudget(bytes, options);
        return id;
      } catch (error) {
        throw importProblem(error);
      }
    },
    async loadBudget(id) {
      try {
        await api.loadBudget(id);
      } catch (error) {
        const { code } = error as { code?: string };
        if (code !== 'budget-in-use') throw error;
        throw new BudgetSourceError(code, 'Another tab has it open');
      }
    },
    async closeBudget() {
      await send('close-budget');
    },
    async deleteBudget(id) {
      const result = await send('delete-budget', { id });
      if (result !== 'ok') throw new Error(`Not deleted: ${result}`);
    },
    async getBudgetNames() {
      const budgets = await api.getBudgets();
      return new Map(
        budgets.flatMap(({ id, name }) => (id ? [[id, name]] : [])),
      );
    },
    exportBudget: () => api.exportBudget(),
    async readTable<Name extends keyof EngineTables>(name: Name) {
      const query = api.q(name).select('*');
      const answer = await api.runQuery(
        // Otherwise the parts of a split come without the whole.
        name === 'transactions' ? query.options({ splits: 'all' }) : query,
      );
      return (answer as { data: EngineTables[Name][] }).data;
    },
    getRules: () => api.getRules(),
    getTags: () => api.getTags(),
    getBudgetMonths: () => api.getBudgetMonths(),
    async getBudgetMonth(month) {
      return (await api.getBudgetMonth(month)) as EngineBudgetMonth;
    },
    async readHeld(months) {
      const held: Record<string, number> = {};
      for (const month of months) {
        const cells = await send('envelope-budget-month', { month });
        const cell = cells.find(({ name }) => name.endsWith(HELD_CELL));
        if (cell?.value) held[month] = Number(cell.value);
      }
      return held;
    },
    async readDeletedImports() {
      const query = api
        .q('transactions')
        .filter({ tombstone: true, imported_id: { $ne: null } })
        .withDead()
        .options({ splits: 'all' })
        .select(['account', 'imported_id']);
      return ((await api.runQuery(query)) as { data: DeletedImport[] }).data;
    },
    async setBudgetAmounts(amounts) {
      await api.batchBudgetUpdates(async () => {
        for (const { month, category, amount } of amounts) {
          await api.setBudgetAmount(month, category, amount);
        }
      });
    },
  };
}

async function startEngine(): Promise<Engine> {
  // Several megabytes, so only someone with a budget of their own gets them.
  const api = await import('@actual-app/api');
  const { send } = await api.init({ dataDir: '/documents' });
  return createEngine(api, send);
}

let running: Promise<Engine> | null = null;

/** Starts Actual's code the first time, and again after it would not start. */
export function loadEngine(): Promise<Engine> {
  running ??= startEngine().catch((error: unknown) => {
    running = null;
    throw error;
  });
  return running;
}
