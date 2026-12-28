import { replaceEqualDeep } from '@tanstack/react-query';

import type { BudgetSource } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import { emptyDocument } from '../sample/document';
import { DocumentStore } from '../sample/DocumentStore';
import { countContents } from '../sample/files/archive';
import type { SampleStorage } from '../sample/storage';
import type { BudgetMonth } from '../types';

import { answerFromDocument } from './answerFromDocument';
import { askBeforeLeaving } from './askBeforeLeaving';
import { createRemover } from './createRemover';
import type { Engine } from './engine';
import { keepSame } from './keepSame';
import {
  createKnownBudgets,
  freeName,
  type KnownBudget,
  toBudgetFile,
} from './knownBudgets';
import { type OneTabOptions, openInOneTab } from './openInOneTab';
import { readBudgetId } from './reading/budgetId';
import { type ActualBudget, readActualBudget } from './reading/document';
import { readEngineMonth, readOpenMonth } from './readMonth';
import { withoutServer } from './withoutServer';
import { answerWrites } from './writing/answerWrites';
import { BudgetWriter } from './writing/BudgetWriter';

type ActualBudgetSourceOptions = {
  storage: SampleStorage;
  loadEngine: () => Promise<Engine>;
  today: string;
} & OneTabOptions;

/**
 * Budgets that came out of Actual, read and changed with Actual's own code and
 * kept in this browser. What needs a server is left to Actual.
 */
export function createActualBudgetSource({
  storage,
  loadEngine,
  today,
  locks,
  channel,
}: ActualBudgetSourceOptions) {
  const store = new DocumentStore(emptyDocument, { today });
  let open: ActualBudget | null = null;
  let problem: unknown = null;
  const writer = new BudgetWriter({
    ...{ store, loadEngine },
    async read(known) {
      const read = await readActualBudget(await loadEngine(), known);
      const document = keepSame(store.document, read.document);
      open = { ...read, document };
      return document;
    },
    onWaiting: () => {
      if (openFile) known.markChanged(openFile);
      askBeforeLeaving(true);
    },
    onSettled: () => {
      askBeforeLeaving(false);
      void checkMonths();
    },
  });
  /** Months that were shown before Actual had worked them out. */
  const early = new Map<string, BudgetMonth>();
  /** Shows them again if Actual made something else of one. */
  const checkMonths = async () => {
    const shown = [...early];
    early.clear();
    const engine = await loadEngine();
    for (const [month, ours] of shown) {
      if (!open || !writer.isSettled) return;
      const actual = await readEngineMonth(engine, open, month);
      if (replaceEqualDeep(ours, actual) === ours) continue;
      store.notify(new Set(['budgets']));
      return;
    }
  };

  const known = createKnownBudgets(storage);
  const oneTab = openInOneTab({ locks, channel });
  const show = (budget: ActualBudget | null) => {
    open = budget;
    writer.reset();
    store.replace(budget?.document ?? emptyDocument);
  };
  // Every tab has its own, so what one opens does not change under another.
  let openFile = known.find(known.openId);

  const { remove, removeLeftovers, alone } = createRemover({
    ...{ known, locks },
    async reopen(engine, removed) {
      if (!open || !openFile || removed.includes(openFile.id)) return;
      await engine.loadBudget(openFile.id);
      // Actual has forgotten the steps of the budget by now.
      writer.reset();
    },
  });

  const requireOpen = (): ActualBudget => {
    if (!open) throw new BudgetSourceError('no-budget-open', 'None is open');
    return open;
  };

  return {
    /** The one that is open in this tab, or was when the page was closed. */
    get openId() {
      return openFile?.id ?? null;
    },

    /** Whether Actual's own code has every change that the screens show. */
    get isSettled() {
      return writer.isSettled;
    },
    settle: () => writer.settle(),

    has: (id: string | null) => known.find(id) !== undefined,

    subscribe: store.subscribe.bind(store),

    /** Reads the budget again from what this browser keeps. */
    async open(id: string, { isAsked = false } = {}): Promise<void> {
      await writer.settle();
      show(null);
      try {
        await oneTab.hold(id, isAsked);
        const engine = await loadEngine();
        await engine.loadBudget(id);
        show(await readActualBudget(engine));
        openFile = known.find(id);
        known.remember({ openId: id });
        problem = null;
      } catch (error) {
        oneTab.letGo();
        problem = error;
        throw error;
      }
    },

    /** Goes back to `id`, or to none, after another one would not open. */
    async recover(id: string | null): Promise<void> {
      if (id) await this.open(id);
      else await this.close();
    },

    onAsked: oneTab.onAsked,
    /** Leaves it to another tab. This one keeps showing where it went. */
    async handOver(): Promise<void> {
      await writer.settle();
      show(null);
      problem = new BudgetSourceError('budget-moved', 'Another tab has it now');
      await (await loadEngine()).closeBudget();
      oneTab.letGo();
    },

    async close(): Promise<void> {
      await writer.settle();
      openFile = undefined;
      known.remember({ openId: null });
      const wasOpen = open !== null;
      show(null);
      if (wasOpen) await (await loadEngine()).closeBudget();
      oneTab.letGo();
    },

    /** Removes what a page that closed too early left in the browser. */
    async tidy(): Promise<void> {
      if (!known.hasLeftovers) return;
      const engine = await loadEngine();
      await alone(() => removeLeftovers(engine));
    },

    import: (bytes: Uint8Array, filename: string) =>
      alone(async () => {
        await writer.settle();
        const engine = await loadEngine();
        const fileId = await readBudgetId(bytes);
        known.remember({ hasLeftovers: true });
        try {
          const id = await engine.importBudget(bytes, filename);
          const ownName = (await engine.getBudgetNames()).get(id) ?? filename;
          const budget = await readActualBudget(engine);
          const isSame = (file: KnownBudget) =>
            fileId !== undefined && file.fileId === fileId;
          // Two copies of one budget would look the same, but work done here stays.
          const before = known.all;
          const isLeft = (file: KnownBudget) => !isSame(file) || file.isChanged;
          const others = before.filter(isLeft);
          const hasReplaced = others.length < before.length;
          const hasKept = others.some(isSame);
          const name = freeName(ownName, others);
          const file = { id, name, fileId };
          known.remember({
            openId: id,
            budgets: [
              ...before.map(old =>
                isLeft(old) ? old : { ...old, isReplaced: true },
              ),
              file,
            ],
          });
          if (!storage.isSaved()) {
            // After a reload nobody would know that it is here.
            known.remember({ openId: openFile?.id ?? null, budgets: before });
            throw new BudgetSourceError('no-room', 'The list is not kept');
          }
          await oneTab.hold(id);
          openFile = file;
          show(budget);
          return {
            ...{ id, name, hasReplaced, hasKept },
            counts: countContents(budget.document),
            leftOut: budget.leftOut,
          };
        } finally {
          // What stays now goes when the next page starts.
          await removeLeftovers(engine).catch(() => undefined);
        }
      }),

    async remove(id: string): Promise<void> {
      await writer.settle();
      const engine = await loadEngine();
      if (openFile?.id === id) show(null);
      const [problem] = await remove(engine, [id]);
      if (problem) throw problem;
      if (openFile?.id === id) openFile = undefined;
      oneTab.letGo(id);
      known.remember({
        openId: known.openId === id ? null : known.openId,
        budgets: known.all.filter(budget => budget.id !== id),
      });
    },

    files: () => known.all.map(toBudgetFile),

    /** Answers in the place of the sample while one of these budgets is open. */
    source: {
      ...answerFromDocument(store),
      ...answerWrites(writer),
      ...withoutServer,

      async getBudgetMonths() {
        return requireOpen().months;
      },

      async getBudgetMonth(month) {
        const budget = requireOpen();
        const { document } = store;
        const ours =
          writer.isSettled && document === budget.document
            ? null
            : readOpenMonth({ ...budget, document }, month, today);
        if (ours) early.set(month, ours);
        return ours ?? readEngineMonth(await loadEngine(), budget, month);
      },

      async getPreferences() {
        return store.document.preferences;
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

      async getSaveState() {
        if (!writer.isSaved) return 'taken-back';
        return storage.isSaved() ? 'saved' : 'no-room';
      },
      /** There is no server, so this only waits until all is saved. */
      async sync() {
        await writer.settle();
        if (!storage.isSaved()) {
          throw new BudgetSourceError('no-room', 'The list is not kept');
        }
      },
      async exportBudget() {
        await writer.settle();
        return (await loadEngine()).exportBudget();
      },
      today: () => today,
    } satisfies Partial<BudgetSource>,
  };
}
