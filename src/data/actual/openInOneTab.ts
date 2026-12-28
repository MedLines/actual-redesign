import { BudgetSourceError } from '../BudgetSourceError';

/** A page that is reloaded still holds the budget for a moment. */
const LEAVING = 1000;
/** Long enough for the other tab to save its last change. */
const HANDING_OVER = 10_000;

/** The part of a `BroadcastChannel` that is needed here. */
export type TabChannel = Pick<
  BroadcastChannel,
  'postMessage' | 'addEventListener'
>;

export type OneTabOptions = {
  /** Missing in a browser that cannot let one tab wait for another. */
  locks: LockManager | undefined;
  channel?: TabChannel;
};

export const inUse = () =>
  new BudgetSourceError('budget-in-use', 'Another tab has it open');

const lockOf = (id: string) => `actual-budgets/open/${id}`;

/**
 * Has a budget open in one tab at a time, as two would write over each other.
 * A tab that wants it can ask the one that has it.
 */
export function openInOneTab({ locks, channel }: OneTabOptions) {
  let held: { id: string; release: () => void } | null = null;

  /** Gives back how to let go, or `null` when another tab kept it. */
  const take = (id: string, wait: number) =>
    new Promise<(() => void) | null>((resolve, reject) => {
      if (!locks) {
        resolve(() => undefined);
        return;
      }
      const signal = AbortSignal.timeout(wait);
      locks
        .request(
          lockOf(id),
          { signal },
          () => new Promise<void>(release => resolve(() => release())),
        )
        .catch((error: unknown) => {
          if (signal.aborted) resolve(null);
          else reject(error as Error);
        });
    });

  /** Takes one that no tab has, without waiting. This tab counts as well. */
  const takeFree = (id: string) =>
    new Promise<(() => void) | null>((resolve, reject) => {
      if (!locks) {
        resolve(held?.id === id ? null : () => undefined);
        return;
      }
      locks
        .request(lockOf(id), { ifAvailable: true }, lock =>
          lock
            ? new Promise<void>(release => resolve(() => release()))
            : resolve(null),
        )
        .catch(reject);
    });

  return {
    has: (id: string | null) => held !== null && held.id === id,
    /** Runs with the ones that no tab has open, and none can open them meanwhile. */
    async withFree<Result>(
      ids: readonly string[],
      run: (free: string[]) => Promise<Result>,
    ): Promise<Result> {
      const taken: { id: string; release: () => void }[] = [];
      try {
        for (const id of ids) {
          const release = await takeFree(id);
          if (release) taken.push({ id, release });
        }
        return await run(taken.map(({ id }) => id));
      } finally {
        for (const { release } of taken) release();
      }
    },
    /** Holds it for this tab, and lets go of the one from before. */
    async hold(id: string, isAsked = false): Promise<void> {
      if (held?.id === id) return;
      if (isAsked) channel?.postMessage(id);
      const release = await take(id, isAsked ? HANDING_OVER : LEAVING);
      if (!release) {
        throw isAsked
          ? new BudgetSourceError('tab-not-answering', 'The other tab kept it')
          : inUse();
      }
      held?.release();
      held = { id, release };
    },
    /** Of `id` if this tab has it, or of whichever it has. */
    letGo(id = held?.id): void {
      if (held?.id !== id) return;
      held?.release();
      held = null;
    },
    /** Hears that another tab wants the budget with this id. */
    onAsked(listener: (id: string) => void): void {
      channel?.addEventListener('message', ({ data }) => {
        if (held && held.id === data) listener(held.id);
      });
    },
  };
}
