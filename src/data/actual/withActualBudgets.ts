import type { BudgetSource, ChangeListener, DataKind } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import { keepStorage as askToKeepStorage } from '../keepStorage';
import { documentKinds } from '../sample/document';
import { createBrowserStorage, type SampleStorage } from '../sample/storage';

import { createActualBudgetSource } from './createActualBudgetSource';
import { type Engine, loadEngine as loadActualEngine } from './engine';
import type { OneTabOptions } from './openInOneTab';

import { fromDate } from '@/lib/dates';

const everything: ReadonlySet<DataKind> = new Set([
  ...documentKinds,
  'files',
  'server',
  'banks',
  'history',
]);

/** What belongs to the device, whichever budget is open. */
const onDevice = new Set<PropertyKey>([
  'getDevicePreferences',
  'setDevicePreferences',
  'getAppVersion',
]);

/** What a screen reads while it draws, so the answer cannot be on its way. */
const askedAtOnce: ReadonlySet<PropertyKey> = new Set<keyof BudgetSource>([
  'today',
  'isFromActual',
  'hasBanks',
]);

/** What a sample budget still changes on screen while another budget is open. */
const outsideBudget = ['device-preferences', 'files'] as const;

type ActualBudgetsOptions = {
  storage?: SampleStorage;
  /** Has its own values in every tab, also after a reload. */
  tabStorage?: SampleStorage;
  loadEngine?: () => Promise<Engine>;
  /** The real day, on which a real budget is read. */
  today?: string;
  /** Asked when there is a budget that a person would miss. */
  keepStorage?: () => Promise<void>;
} & Partial<OneTabOptions>;

/**
 * Adds budgets that were exported from Actual to a source with sample budgets.
 * One budget is open at a time, and the source of that one answers.
 */
export function withActualBudgets(
  sample: BudgetSource,
  {
    storage = createBrowserStorage('actual-budgets'),
    tabStorage = createBrowserStorage(
      'actual-budgets',
      () => window.sessionStorage,
    ),
    loadEngine = loadActualEngine,
    today = fromDate(new Date()),
    keepStorage = askToKeepStorage,
    locks = navigator.locks,
    channel = new BroadcastChannel('actual-budgets'),
  }: ActualBudgetsOptions = {},
): BudgetSource {
  const actual = createActualBudgetSource({
    ...{ storage, tabStorage, loadEngine, today, locks, channel },
  });
  const tidied = actual.tidy().catch(() => undefined);
  const listeners = new Set<ChangeListener>();
  const notify = (kinds: ReadonlySet<DataKind>) => {
    for (const listener of listeners) listener(kinds);
  };
  const isActualOpen = () => actual.openId !== null;

  /** While a budget opens nothing is read, so that no screen shows half of it. */
  let opening: Promise<void> | null = null;
  const whileOpening = async <Result>(run: () => Promise<Result>) => {
    const result = Promise.all([opening, tidied]).then(run);
    const settled = result.then(
      () => undefined,
      () => undefined,
    );
    opening = settled;
    try {
      return await result;
    } finally {
      if (opening === settled) opening = null;
      notify(everything);
    }
  };

  sample.subscribe(kinds => {
    const changed = isActualOpen()
      ? new Set(outsideBudget.filter(kind => kinds.has(kind)))
      : kinds;
    if (changed.size > 0) notify(changed);
  });
  actual.subscribe(kinds => {
    if (isActualOpen() && !opening) notify(kinds);
  });

  /** Before anything else opens, as a change that is lost says so where it was made. */
  const finish = async () => {
    await opening;
    await actual.settle();
  };
  actual.onAsked(id => {
    // Not while a batch runs, as the rest of it would find the budget closed.
    finish()
      .then(() => whileOpening(() => actual.handOver(id)))
      // When its last change is lost it stays, and says so here.
      .catch(() => undefined);
  });
  const leaveActual = async () => {
    // One that is on its way would come after what was chosen since.
    await finish();
    if (isActualOpen()) await whileOpening(() => actual.close());
  };
  /** For what opens a sample budget. */
  const inSample =
    <Args extends unknown[], Result>(
      action: (...args: Args) => Promise<Result>,
    ) =>
    async (...args: Args): Promise<Result> => {
      await finish();
      const result = await action(...args);
      await leaveActual();
      return result;
    };

  /** When a budget does not open, the one from before stays. */
  const orStay = async <Result>(opened: Promise<Result>): Promise<Result> => {
    const { openId: before } = actual;
    try {
      return await opened;
    } catch (error) {
      await actual.recover(before).catch(() => undefined);
      throw error;
    }
  };

  /** Closing it for one budget says nothing about the next. */
  const showBanner = () =>
    sample.setDevicePreferences({ 'ui.fromActualBannerClosed': false });

  const refuse = async (): Promise<never> => {
    throw new BudgetSourceError('not-supported', 'This is left to Actual');
  };
  /** For what changes a sample budget from the list, also while another one is open. */
  const forSample =
    <Args extends unknown[], Result>(
      action: (id: string, ...args: Args) => Promise<Result>,
    ) =>
    (id: string, ...args: Args): Promise<Result> =>
      actual.has(id) ? refuse() : action(id, ...args);

  const own: Partial<BudgetSource> = {
    demoServer: sample.demoServer,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async getBudgets() {
      return [...actual.files(), ...(await sample.getBudgets())];
    },
    async loadBudget(id) {
      if (actual.has(id)) {
        await finish();
        await whileOpening(() => orStay(actual.open(id)));
        await showBanner();
        void keepStorage();
      } else {
        await inSample(sample.loadBudget)(id);
      }
    },
    async takeOverBudget(id = actual.openId ?? undefined) {
      if (id === undefined) return;
      await finish();
      const opened = () => actual.open(id, { isAsked: true });
      // The one that this tab waits for has nothing before it to go back to.
      const isWaitedFor = id === actual.openId;
      await whileOpening(() => (isWaitedFor ? opened() : orStay(opened())));
      await showBanner();
      void keepStorage();
    },
    downloadBudget: inSample(sample.downloadBudget),
    async createBudget(file) {
      const id = await inSample(sample.createBudget)(file);
      void keepStorage();
      return id;
    },
    renameBudget: forSample(sample.renameBudget),
    duplicateBudget: forSample(sample.duplicateBudget),
    async closeBudget() {
      await finish();
      await sample.closeBudget();
      await leaveActual();
    },
    async deleteBudget(file, from) {
      const { id } = file;
      await finish();
      if (id && actual.has(id)) await whileOpening(() => actual.remove(id));
      else await sample.deleteBudget(file, from);
    },
    async importBudget(bytes, options) {
      try {
        const imported = await inSample(sample.importBudget)(bytes, options);
        void keepStorage();
        return imported;
      } catch (error) {
        const isFromActual =
          error instanceof BudgetSourceError && error.code === 'not-supported';
        if (!isFromActual) throw error;
        await finish();
        const imported = await whileOpening(() =>
          orStay(actual.import(bytes, options.filename)),
        );
        await showBanner();
        void keepStorage();
        return imported;
      }
    },
    resetSample: sample.resetSample && inSample(sample.resetSample),
    returnToSample: leaveActual,
  };

  const { openId } = actual;
  if (openId) {
    // One that does not open says so when it is asked for.
    whileOpening(() => actual.open(openId)).catch(() => undefined);
  }

  const answer = (name: PropertyKey): unknown => {
    if (Object.hasOwn(own, name)) return Reflect.get(own, name);
    if (onDevice.has(name) || !isActualOpen()) return Reflect.get(sample, name);
    return Reflect.get(actual.source, name);
  };
  return new Proxy(sample, {
    get(_, name) {
      if (askedAtOnce.has(name)) {
        return () => (answer(name) as () => unknown)();
      }
      if (!Object.hasOwn(sample, name) && !Object.hasOwn(own, name)) {
        return undefined;
      }
      if (Object.hasOwn(own, name) || onDevice.has(name)) return answer(name);
      if (name === 'getSampleImportFile' && isActualOpen()) return undefined;
      // Which budget answers is only decided when it is asked, as a screen may hold on to a method.
      return async (...args: unknown[]) => {
        await opening;
        const method = answer(name) ?? refuse;
        return (method as (...args: unknown[]) => unknown)(...args);
      };
    },
  });
}
