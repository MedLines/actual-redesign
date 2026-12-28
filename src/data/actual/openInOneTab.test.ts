import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSampleBudgetSource } from '../sample';
import { createBrowserStorage } from '../sample/storage';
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
const asActual = { type: 'actual', filename: 'olive.zip' } as const;

/** The locks and the messages of one browser, which jsdom does not have. */
function createBrowser() {
  const held = new Map<string, Promise<void>>();
  const request = async (
    name: string,
    ...rest: [{ signal?: AbortSignal }, () => Promise<void>] | [() => unknown]
  ) => {
    const run = rest.at(-1) as () => Promise<void>;
    const signal =
      rest.length > 1 ? (rest[0] as { signal?: AbortSignal }).signal : null;
    const isStopped = new Promise<never>((_, reject) => {
      signal?.addEventListener('abort', () => reject(signal.reason as Error));
    });
    // Only heard while it waits.
    isStopped.catch(() => undefined);
    while (held.has(name)) await Promise.race([held.get(name), isStopped]);
    const running = Promise.resolve(run());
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
    openTab() {
      const { engine } = createFakeEngine(names);
      const source = withActualBudgets(createSampleBudgetSource(), {
        keepStorage: async () => undefined,
        storage: createBrowserStorage('actual-budgets'),
        loadEngine: async () => engine,
        today: '2026-12-31',
        locks: { request } as unknown as LockManager,
        channel: openChannel(),
      });
      return { source, engine };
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
    expect(order).toEqual(['notes-save-undoable', 'closed']);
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
});
