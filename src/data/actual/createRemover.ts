import type { Engine } from './engine';
import type { createKnownBudgets } from './knownBudgets';
import type { openInOneTab } from './openInOneTab';

const LOCK = 'actual-budgets/import';

type RemoverOptions = {
  known: ReturnType<typeof createKnownBudgets>;
  oneTab: ReturnType<typeof openInOneTab>;
  locks: LockManager | undefined;
  /** The engine closes whatever is open when it deletes, so this opens it again. */
  reopen: (engine: Engine, removed: readonly string[]) => Promise<void>;
};

/** Takes budgets out of the browser. */
export function createRemover({
  known,
  oneTab,
  locks,
  reopen,
}: RemoverOptions) {
  /** Gives back what went wrong, for each one that stays. */
  const remove = async (engine: Engine, ids: readonly string[]) => {
    const problems: unknown[] = [];
    await engine.closeBudget();
    for (const id of ids) {
      try {
        await engine.deleteBudget(id);
      } catch (error) {
        problems.push(error);
      }
    }
    await reopen(engine, ids);
    return problems;
  };
  const isListed = (id: string) => known.all.some(file => file.id === id);
  return {
    remove,
    /**
     * Removes what is not in the list, or has a newer copy in its place. One that
     * a tab has open stays, as it can still be changed there and then it is kept.
     */
    async removeLeftovers(engine: Engine): Promise<void> {
      const names = await engine.getBudgetNames();
      const ids = [...names.keys()].filter(id => !isListed(id));
      await oneTab.withFree(ids, async free => {
        // It may have been changed, and kept for that, before its tab let go.
        const unwanted = free.filter(id => !isListed(id));
        if (unwanted.length > 0) await remove(engine, unwanted);
      });
      const left = [...(await engine.getBudgetNames()).keys()];
      known.forgetRemoved(new Set(left));
      known.remember({ hasLeftovers: left.some(id => !isListed(id)) });
    },
    /** One tab at a time, or the budget that another one brings in would look left over. */
    alone: async <Result>(run: () => Promise<Result>): Promise<Result> =>
      locks ? await locks.request(LOCK, run) : run(),
  };
}
