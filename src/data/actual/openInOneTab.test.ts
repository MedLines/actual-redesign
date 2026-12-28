import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSampleBudgetSource } from '../sample';
import { createBrowserStorage, createMemoryStorage } from '../sample/storage';
import { writeZip } from '../zip';

import type { Engine } from './engine';
import { createFakeEngine } from './fakeEngine';
import type { TabChannel } from './openInOneTab';
import { withActualBudgets } from './withActualBudgets';

const bytes = (text: string) => new TextEncoder().encode(text);
const exported = writeZip([
  { name: 'db.sqlite', bytes: bytes('database') },
  { name: 'metadata.json', bytes: bytes(JSON.stringify({ id: 'olive-1' })) },
]);
const another = writeZip([
  { name: 'db.sqlite', bytes: bytes('database') },
  { name: 'metadata.json', bytes: bytes(JSON.stringify({ id: 'plum-1' })) },
]);
const asActual = { type: 'actual', filename: 'olive.zip' } as const;

/** The locks and the messages of one browser, which jsdom does not have. */
function createBrowser() {
  const held = new Map<string, Promise<void>>();
  type Options = { signal?: AbortSignal; ifAvailable?: boolean };
  type Run = (lock: object | null) => Promise<void>;
  const request = async (name: string, ...rest: [Options, Run] | [Run]) => {
    const run = rest.at(-1) as Run;
    const { signal, ifAvailable }: Options =
      rest.length > 1 ? (rest[0] as Options) : {};
    if (ifAvailable && held.has(name)) return run(null);
    const isStopped = new Promise<never>((_, reject) => {
      signal?.addEventListener('abort', () => reject(signal.reason as Error));
    });
    // Only heard while it waits.
    isStopped.catch(() => undefined);
    while (held.has(name)) await Promise.race([held.get(name), isStopped]);
    const running = Promise.resolve(run({}));
    held.set(
      name,
      running.finally(() => held.delete(name)),
    );
    return running;
  };
  type Listener = (event: MessageEvent) => void;
  const tabs: Listener[] = [];
  const openChannel = (): TabChannel => {
    let own: Listener | null = null;
    return {
      addEventListener: (_: string, listener: unknown) => {
        own = listener as Listener;
        tabs.push(own);
      },
      postMessage(data: unknown) {
        for (const tab of tabs) {
          if (tab !== own) tab({ data } as MessageEvent);
        }
      },
    };
  };
  const names = new Map<string, string>();
  return {
    names,
    /** Gets what the tab kept when it is a reload. */
    openTab(tabStorage = createMemoryStorage()) {
      const { engine } = createFakeEngine(names);
      const source = withActualBudgets(createSampleBudgetSource(), {
        keepStorage: async () => undefined,
        storage: createBrowserStorage('actual-budgets'),
        tabStorage,
        loadEngine: async () => engine,
        today: '2026-12-31',
        locks: { request } as unknown as LockManager,
        channel: openChannel(),
      });
      return { source, engine, tabStorage };
    },
  };
}

describe('A budget in several tabs', () => {
  beforeEach(() => window.localStorage.clear());

  it('says where it is, and moves when it is asked for', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await expect(second.source.getCurrentBudget()).rejects.toMatchObject({
      code: 'budget-in-use',
    });

    await second.source.takeOverBudget?.();
    expect(await second.source.getAccounts()).toHaveLength(1);
    await expect(first.source.getCurrentBudget()).rejects.toMatchObject({
      code: 'budget-moved',
    });

    await first.source.takeOverBudget?.();
    expect(await first.source.getAccounts()).toHaveLength(1);
    await expect(second.source.getCurrentBudget()).rejects.toMatchObject({
      code: 'budget-moved',
    });
  });

  it('waits for the last change of the other tab', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    await first.source.importBudget(exported, asActual);
    const order: string[] = [];
    first.engine.send = (async (name: string) => {
      await new Promise(resolve => setTimeout(resolve, 50));
      order.push(name);
    }) as Engine['send'];
    const { closeBudget } = first.engine;
    first.engine.closeBudget = async () => {
      order.push('closed');
      await closeBudget();
    };
    const second = browser.openTab();
    await second.source.getCurrentBudget().catch(() => undefined);
    void first.source.updateNote('groceries', 'For four');
    await second.source.takeOverBudget?.();
    expect(order).toEqual(['notes-save-undoable', 'storage-flush', 'closed']);
  });

  it('opens at once after the other tab went to the sample', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await second.source.getCurrentBudget().catch(() => undefined);
    await first.source.returnToSample?.();
    await second.source.loadBudget(id);
    expect(await second.source.getAccounts()).toHaveLength(1);
  });

  it('stays where it is when the other tab does not answer', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await second.source.getCurrentBudget().catch(() => undefined);
    await second.source.returnToSample?.();
    first.engine.closeBudget = () => new Promise(() => undefined);
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
      const stop = new AbortController();
      setTimeout(() => stop.abort(new Error('Too late')), 20);
      return stop.signal;
    });
    try {
      await expect(second.source.takeOverBudget?.(id)).rejects.toMatchObject({
        code: 'tab-not-answering',
      });
      expect(await second.source.getCurrentBudget()).toMatchObject({
        name: 'Home',
      });
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('waits for the rest of a batch before it goes', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    await first.source.importBudget(exported, asActual);
    const order: string[] = [];
    first.engine.send = (async (name: string) => {
      await new Promise(resolve => setTimeout(resolve, 50));
      order.push(name);
      return name === 'account-group-create' ? 'bank' : undefined;
    }) as Engine['send'];
    const { closeBudget } = first.engine;
    first.engine.closeBudget = async () => {
      order.push('closed');
      await closeBudget();
    };
    const second = browser.openTab();
    await second.source.getCurrentBudget().catch(() => undefined);
    const batch = first.source.batchBudgetUpdates(async () => {
      const group = await first.source.createAccountGroup({ name: 'Bank' });
      await first.source.updateAccount('everyday', { account_group_id: group });
    });
    await new Promise(resolve => setTimeout(resolve, 20));
    await second.source.takeOverBudget?.();
    await batch;
    expect(order.at(0)).toBe('account-group-create');
    expect(order).not.toContain('undo');
    expect(order.length).toBeGreaterThan(2);
    expect(order.at(-1)).toBe('closed');
  });

  it('keeps a changed copy that was replaced while a tab had it open', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    const { getRules } = second.engine;
    let change: Promise<void> | undefined;
    // The copy is changed while the newer one is still being read.
    second.engine.getRules = async () => {
      change ??= first.source.updateNote('groceries', 'An hour of work');
      await change;
      return getRules();
    };
    await second.source.importBudget(exported, asActual);
    await first.source.returnToSample?.();
    // Every page that starts tidies up.
    await browser.openTab().source.getBudgets();
    expect(browser.names.has(id)).toBe(true);
    await first.source.loadBudget(id);
    expect(await first.source.getAccounts()).toHaveLength(1);
  });

  it('keeps a copy that is changed after a newer one took its place', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await second.source.importBudget(exported, asActual);
    await first.source.updateNote('groceries', 'An hour of work');
    await first.source.returnToSample?.();
    const third = browser.openTab();
    await third.source.loadBudget(id);
    expect(await third.source.getCurrentBudget()).toMatchObject({ id });
  });

  it('is still the one to open after the tab it left goes to the sample', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await second.source.getCurrentBudget().catch(() => undefined);
    await second.source.takeOverBudget?.();
    await first.source.returnToSample?.();

    // It holds the budget still, so a new tab says where it is.
    await expect(
      browser.openTab().source.getCurrentBudget(),
    ).rejects.toMatchObject({ code: 'budget-in-use' });
    expect(second.tabStorage.read('open')).toEqual({ id });
    const reloaded = browser.openTab(first.tabStorage);
    expect(reloaded.source.isFromActual()).toBe(false);
  });

  it('keeps the budget that was opened while another one was asked for', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await second.source.getCurrentBudget().catch(() => undefined);
    const { importBudget } = first.engine;
    first.engine.importBudget = async (...args) => {
      await new Promise(resolve => setTimeout(resolve, 100));
      return importBudget(...args);
    };
    const importing = first.source.importBudget(another, asActual);
    await new Promise(resolve => setTimeout(resolve, 20));
    await second.source.takeOverBudget?.(id);
    const other = await importing;
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(await first.source.getCurrentBudget()).toMatchObject({
      id: other.id,
    });
    expect(await second.source.getCurrentBudget()).toMatchObject({ id });
  });

  it('is not deleted while another tab has it open', async () => {
    const browser = createBrowser();
    const first = browser.openTab();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = browser.openTab();
    await second.source.returnToSample?.();
    const file = { id, cloudFileId: null };
    await expect(
      second.source.deleteBudget(file, 'device'),
    ).rejects.toMatchObject({ code: 'budget-in-use' });
    expect(await first.source.getAccounts()).toHaveLength(1);
  });

  it('is open again when it could not be deleted', async () => {
    const { source, engine } = createBrowser().openTab();
    const { id } = await source.importBudget(exported, asActual);
    engine.deleteBudget = async () => {
      throw new Error('Not deleted');
    };
    const file = { id, cloudFileId: null };
    await expect(source.deleteBudget(file, 'device')).rejects.toThrow();
    expect(await source.getCurrentBudget()).toMatchObject({ id });
    expect(await source.getAccounts()).toHaveLength(1);
  });
});
