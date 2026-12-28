import type { BudgetSource } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import { createDocumentSource } from '../sample/createDocumentSource';
import { emptyDocument } from '../sample/document';
import { DocumentStore } from '../sample/DocumentStore';
import { countContents } from '../sample/files/archive';
import type { SampleStorage } from '../sample/storage';
import type { BudgetFile } from '../types';

import type { Engine } from './engine';
import { readBudgetId } from './reading/budgetId';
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

/** `fileId` is what Actual itself calls the budget. */
type KnownBudget = { id: string; name: string; fileId?: string };

type KnownBudgets = {
  /** The one to open when a page starts. */
  openId: string | null;
  budgets: KnownBudget[];
  /** The browser may hold budgets that are not in the list. */
  hasLeftovers?: boolean;
};

const STATE = 'budgets';
const LOCK = 'actual-budgets/import';
const none: KnownBudgets = { openId: null, budgets: [] };

type ActualBudgetSourceOptions = {
  /** Remembers which budgets are here, so the engine only starts when one is opened. */
  storage: SampleStorage;
  loadEngine: () => Promise<Engine>;
  today: string;
  locks: LockManager | undefined;
};

function toBudgetFile({ id, name }: KnownBudget) {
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
  locks,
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
  // Every tab has its own, so what one opens does not change under another.
  let openFile = known().budgets.find(({ id }) => id === known().openId);

  /** Takes budgets out of the browser. Another tab can have one open, and then it stays. */
  const drop = async (engine: Engine, ids: readonly string[]) => {
    // The engine closes whatever is open when it deletes.
    await engine.closeBudget();
    try {
      for (const id of ids) await engine.deleteBudget(id);
    } finally {
      if (open && openFile && !ids.includes(openFile.id)) {
        await engine.loadBudget(openFile.id);
      }
    }
  };
  const dropLeftovers = async (engine: Engine) => {
    const listed = new Set(known().budgets.map(({ id }) => id));
    const names = await engine.getBudgetNames();
    const ids = [...names.keys()].filter(id => !listed.has(id));
    if (ids.length > 0) await drop(engine, ids);
    remember({ hasLeftovers: false });
  };
  /** One tab at a time, or the budget that another one brings in would look left over. */
  const alone = async <Result>(run: () => Promise<Result>): Promise<Result> =>
    locks ? await locks.request(LOCK, run) : run();

  const requireOpen = (): ActualBudget => {
    if (!open) throw new BudgetSourceError('no-budget-open', 'None is open');
    return open;
  };

  return {
    /** The one that is open in this tab, or was when the page was closed. */
    get openId() {
      return openFile?.id ?? null;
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
        openFile = known().budgets.find(file => file.id === id);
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
      openFile = undefined;
      remember({ openId: null });
      const wasOpen = open !== null;
      show(null);
      if (wasOpen) await (await loadEngine()).closeBudget();
    },

    /** Removes what a page that closed too early left in the browser. */
    async tidy(): Promise<void> {
      if (!known().hasLeftovers) return;
      const engine = await loadEngine();
      await alone(() => dropLeftovers(engine));
    },

    import: (bytes: Uint8Array, filename: string) =>
      alone(async () => {
        const engine = await loadEngine();
        const fileId = await readBudgetId(bytes);
        remember({ hasLeftovers: true });
        try {
          const id = await engine.importBudget(bytes, filename);
          const name = (await engine.getBudgetNames()).get(id) ?? filename;
          const budget = await readActualBudget(engine);
          // Two copies of one budget would look the same.
          const others = known().budgets.filter(
            file => fileId === undefined || file.fileId !== fileId,
          );
          const hasReplaced = others.length < known().budgets.length;
          openFile = { id, name, fileId };
          remember({ openId: id, budgets: [...others, openFile] });
          show(budget);
          return {
            ...{ id, name, hasReplaced },
            counts: countContents(budget.document),
            leftOut: budget.leftOut,
          };
        } finally {
          // What stays now goes when the next page starts.
          await dropLeftovers(engine).catch(() => undefined);
        }
      }),

    async remove(id: string): Promise<void> {
      const engine = await loadEngine();
      if (openFile?.id === id) show(null);
      await drop(engine, [id]);
      if (openFile?.id === id) openFile = undefined;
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
        if (!openFile) return null;
        if (!open) {
          throw (
            problem ??
            new BudgetSourceError('not-found', `${openFile.name} is not here`)
          );
        }
        return toBudgetFile(openFile);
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
      hasBanks: () => false,
    } satisfies Partial<BudgetSource>,
  };
}
