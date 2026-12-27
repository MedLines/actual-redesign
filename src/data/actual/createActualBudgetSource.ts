import type { BudgetSource } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import { createDocumentSource } from '../sample/createDocumentSource';
import { emptyDocument } from '../sample/document';
import { DocumentStore } from '../sample/DocumentStore';
import { countContents } from '../sample/files/archive';
import type { SampleStorage } from '../sample/storage';
import type { BudgetFile } from '../types';
import { readZip } from '../zip';

import type { Engine } from './engine';
import { readBudgetMonth } from './reading/budgetMonth';
import { type ActualBudget, readActualBudget } from './reading/document';

/** What a budget from Actual can be asked. Everything else would change it. */
const documentReads = [
  'getAccounts',
  'getAccountBalance',
  'getAccountGroups',
  'getBudgetSuggestions',
  'getCategoryGroups',
  'getCategories',
  'getTransactions',
  'runRules',
  'testRules',
  'getPayees',
  'getCommonPayees',
  'getTags',
  'getNote',
  'getNotes',
  'getRules',
  'getPayeeRules',
  'getRuleMatches',
  'previewRule',
  'getSchedules',
  'getScheduleDates',
  'discoverSchedules',
  'getCustomReports',
  'getDashboardPages',
  'getDashboardWidgets',
  'getFilters',
] as const satisfies (keyof BudgetSource)[];

/** Changes numbers, so it is not only how the budget looks. */
const BUDGET_TYPE = 'budgetType';

type KnownBudgets = {
  openId: string | null;
  /** `fileId` is what Actual itself calls the budget. */
  budgets: { id: string; name: string; fileId?: string }[];
};

const STATE = 'budgets';
const none: KnownBudgets = { openId: null, budgets: [] };

type ActualBudgetSourceOptions = {
  /** Remembers which budgets are here, so the engine only starts when one is opened. */
  storage: SampleStorage;
  loadEngine: () => Promise<Engine>;
  today: string;
};

/** Another tab can have it open, and then it stays. */
function isDeleted(engine: Engine, id: string): Promise<boolean> {
  return engine.deleteBudget(id).then(
    () => true,
    () => false,
  );
}

/** What Actual itself calls the budget in a file. */
async function readBudgetId(bytes: Uint8Array): Promise<string | undefined> {
  const entries = await readZip(bytes);
  const metadata = entries.find(
    ({ name }) => name.split('/').at(-1) === 'metadata.json',
  );
  if (!metadata) return undefined;
  const { id }: { id?: unknown } = JSON.parse(
    new TextDecoder().decode(metadata.bytes),
  );
  return typeof id === 'string' ? id : undefined;
}

function toBudgetFile({ id, name }: KnownBudgets['budgets'][number]) {
  return {
    ...{ id, name },
    cloudFileId: null,
    groupId: null,
    encryptKeyId: null,
    hasKey: false,
    owner: null,
    usersWithAccess: [],
    state: 'read-only',
  } satisfies BudgetFile;
}

/**
 * Budgets that came out of Actual, read with Actual's own code and kept in this
 * browser. They can be looked at and not changed, except for how they show
 * dates and amounts.
 */
export function createActualBudgetSource({
  storage,
  loadEngine,
  today,
}: ActualBudgetSourceOptions) {
  const store = new DocumentStore(emptyDocument, { today });
  const documentSource = createDocumentSource(store);
  let open: ActualBudget | null = null;
  let problem: unknown = null;

  const known = () => storage.read<KnownBudgets>(STATE) ?? none;
  const remember = (fields: Partial<KnownBudgets>) =>
    storage.write(STATE, { ...known(), ...fields });
  const show = (budget: ActualBudget | null) => {
    open = budget;
    store.replace(budget?.document ?? emptyDocument);
  };
  const requireOpen = (): ActualBudget => {
    if (!open) throw new BudgetSourceError('no-budget-open', 'None is open');
    return open;
  };

  return {
    /** The one that is open, or was when the page was closed. */
    get openId() {
      return known().openId;
    },

    has: (id: string | null) => known().budgets.some(file => file.id === id),

    subscribe: store.subscribe.bind(store),

    /** Reads the budget again from what this browser keeps. */
    async open(id: string): Promise<void> {
      show(null);
      try {
        const engine = await loadEngine();
        await engine.loadBudget(id);
        show(await readActualBudget(engine));
        remember({ openId: id });
        problem = null;
      } catch (error) {
        problem = error;
        throw error;
      }
    },

    /** Goes back to `id`, or to none, after another one would not open. */
    async recover(id: string | null): Promise<void> {
      if (id) await this.open(id);
      else await this.close();
    },

    async close(): Promise<void> {
      remember({ openId: null });
      const wasOpen = open !== null;
      show(null);
      if (wasOpen) await (await loadEngine()).closeBudget();
    },

    async import(bytes: Uint8Array, filename: string) {
      const engine = await loadEngine();
      const id = await engine.importBudget(bytes, filename);
      const name = (await engine.getBudgetNames()).get(id) ?? filename;
      const budget = await readActualBudget(engine);
      const fileId = await readBudgetId(bytes);
      // Two copies of one budget would look the same, and one could stay behind unseen.
      const budgets: KnownBudgets['budgets'] = [];
      for (const file of known().budgets) {
        const isOlderCopy = fileId !== undefined && file.fileId === fileId;
        if (!isOlderCopy || !(await isDeleted(engine, file.id))) {
          budgets.push(file);
        }
      }
      remember({ openId: id, budgets: [...budgets, { id, name, fileId }] });
      show(budget);
      return {
        ...{ id, name },
        counts: countContents(budget.document),
        leftOut: budget.leftOut,
      };
    },

    async remove(id: string): Promise<void> {
      const engine = await loadEngine();
      if (known().openId === id) {
        show(null);
        await engine.closeBudget();
      }
      await engine.deleteBudget(id);
      const { openId, budgets } = known();
      remember({
        openId: openId === id ? null : openId,
        budgets: budgets.filter(budget => budget.id !== id),
      });
    },

    files: () => known().budgets.map(toBudgetFile),

    /** Answers in the place of the sample while one of these budgets is open. */
    source: {
      ...(Object.fromEntries(
        documentReads.map(name => [name, documentSource[name]]),
      ) as Pick<BudgetSource, (typeof documentReads)[number]>),

      async getBudgetMonths() {
        return requireOpen().months;
      },

      async getBudgetMonth(month) {
        const { document, goals, months } = requireOpen();
        if (!months.includes(month)) {
          throw new BudgetSourceError('not-found', `${month} has no budget`);
        }
        const type = document.preferences.budgetType ?? 'envelope';
        const budgets =
          type === 'tracking'
            ? document.trackingBudgets
            : document.envelopeBudgets;
        const engine = await loadEngine();
        return readBudgetMonth(await engine.getBudgetMonth(month), {
          type,
          budgets: budgets[month] ?? {},
          goals: goals.get(month) ?? new Map(),
        });
      },

      async getPreferences() {
        return store.document.preferences;
      },

      async setPreference(id, value) {
        if (id === BUDGET_TYPE) {
          throw new BudgetSourceError('read-only', 'This changes the numbers');
        }
        store.amend(document => {
          const { [id]: _previous, ...others } = document.preferences;
          const preferences =
            value === undefined ? others : { ...others, [id]: value };
          return { ...document, preferences };
        });
        await (await loadEngine()).setPreference(id, value);
      },

      async getCurrentBudget() {
        const { openId, budgets } = known();
        const file = budgets.find(({ id }) => id === openId);
        if (!file) return null;
        if (!open) {
          throw (
            problem ??
            new BudgetSourceError('not-found', `${file.name} is not here`)
          );
        }
        return toBudgetFile(file);
      },

      isSaved: async () => true,
      exportBudget: async () => (await loadEngine()).exportBudget(),
      getBackups: async () => [],
      getServerVersion: async () => null,
      getServerStatus: async () => ({ state: 'none' }),
      getSyncStatus: async () => ({ state: 'local' }),
      getEncryptionStatus: async () => ({ state: 'off' }),
      getBankProviders: async () => [],
      getUndoState: async () => ({ canUndo: false, canRedo: false }),
      undo: async () => undefined,
      redo: async () => undefined,
      today: () => today,
      isReadOnly: () => true,
    } satisfies Partial<BudgetSource>,
  };
}
