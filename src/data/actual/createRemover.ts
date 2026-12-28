import type { Engine } from './engine';
import type { createKnownBudgets } from './knownBudgets';

const LOCK = 'actual-budgets/import';

type RemoverOptions = {
  known: ReturnType<typeof createKnownBudgets>;
  locks: LockManager | undefined;
  /** The engine closes whatever is open when it deletes, so this opens it again. */
  reopen: (engine: Engine, removed: readonly string[]) => Promise<void>;
};

/** Takes budgets out of the browser. Another tab can have one open, and then it stays. */
export function createRemover({ known, locks, reopen }: RemoverOptions) {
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
  return {
    remove,
    /** Removes what is not in the list, or has a newer copy in its place. */
    async removeLeftovers(engine: Engine): Promise<void> {
      const listed = new Set(known.all.map(({ id }) => id));
      const names = await engine.getBudgetNames();
      const ids = [...names.keys()].filter(id => !listed.has(id));
      const problems = ids.length > 0 ? await remove(engine, ids) : [];
      known.forgetRemoved(new Set((await engine.getBudgetNames()).keys()));
      known.remember({ hasLeftovers: problems.length > 0 });
    },
    /** One tab at a time, or the budget that another one brings in would look left over. */
    alone: async <Result>(run: () => Promise<Result>): Promise<Result> =>
      locks ? await locks.request(LOCK, run) : run(),
  };
}
