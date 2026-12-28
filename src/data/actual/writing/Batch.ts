import type { Engine, Send } from '../engine';

import { writeAmounts } from './amounts';
import type { Entry } from './History';
import type { Job } from './SaveQueue';
import type { Change, WriteName, WriteResult } from './writes';

/** One write that has been drafted and is not on its way yet. */
export type Part = Pick<Change, 'before' | 'after' | 'answer'> & {
  run: (change: Change) => Promise<WriteResult<WriteName> | void>;
  /** Parts next to each other with the same one go as one. */
  together?: unknown;
  rereads?: boolean;
  hasNoStep?: boolean;
};

export function toJob(
  { run, before, after, answer, rereads, hasNoStep }: Part,
  entry: Entry,
  loadEngine: () => Promise<Engine>,
): Job {
  entry.rereads ||= rereads ?? false;
  return {
    entry: hasNoStep ? undefined : entry,
    rereads,
    run: async (send: Send) => {
      const engine = await loadEngine();
      return run({
        ...{ send, engine, before, after, answer },
        startsSetting: () => {
          entry.hasFirstValue = true;
        },
        fillAmounts: async () => {
          entry.hasAmounts = true;
          await writeAmounts(engine, before, after);
        },
      });
    },
  };
}

/** Several writes that are one change. They wait until all are made. */
export class Batch {
  readonly entry: Entry;
  #parts: Part[] = [];
  #writes = 0;

  constructor(before: Entry['before']) {
    this.entry = { before, steps: 0, rereads: false };
  }

  /** How many writes were made in it. */
  get writes(): number {
    return this.#writes;
  }

  /** The steps it takes at least. What has been sent is saved, so those are known. */
  get leastSteps(): number {
    return this.entry.steps + this.#parts.length;
  }

  /** Whether the engine already has some of it. */
  get isSaved(): boolean {
    return this.entry.steps > 0 || this.entry.hasAmounts === true;
  }

  add(part: Part): void {
    this.#writes++;
    const last = this.#parts.at(-1);
    if (last && part.together && last.together === part.together) {
      this.#parts.splice(-1, 1, { ...part, before: last.before });
      return;
    }
    this.#parts.push(part);
  }

  /** Gives what has not been sent yet, once. */
  take(): Part[] {
    const parts = this.#parts;
    this.#parts = [];
    return parts;
  }
}
