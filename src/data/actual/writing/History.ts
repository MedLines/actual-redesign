import { type BudgetDocument, documentKeys } from '../../sample/document';

/** One change that can be taken back. */
export type Entry = {
  before: BudgetDocument;
  /** How many steps it is in the engine. Known once it is saved. */
  steps: number;
  /** Has amounts that the engine keeps no step for, so they are set again. */
  hasAmounts?: boolean;
  /** Has a first value of a preference, which Actual keeps when it goes back. */
  hasFirstValue?: boolean;
  rereads: boolean;
};

type Undone = Entry & { after: BudgetDocument };

/** The engine remembers 20, and needs one to stand on. */
export const MOST_STEPS = 19;

/** What can be undone, in step with the engine's own history. */
export class History {
  #past: Entry[] = [];
  #future: Undone[] = [];
  /** What the engine has done by now. It comes after what the screen shows. */
  #done: Entry[] = [];

  get state() {
    return {
      canUndo: this.#past.length > 0,
      canRedo: this.#future.length > 0,
    };
  }

  add(entry: Entry): void {
    this.#past.push(entry);
    this.#future = [];
    if (entry.steps > MOST_STEPS) this.#past = [];
  }

  has(entry: Entry): boolean {
    return this.#past.includes(entry);
  }

  clear(): void {
    this.#past = [];
    this.#future = [];
  }

  /**
   * Counts what the engine has saved, also when it was undone on screen since.
   * Forgets what the engine forgets for it, and says whether that was anything.
   */
  addDone(entry: Entry): boolean {
    if (this.#done.at(-1) !== entry) this.#done.push(entry);
    let steps = 0;
    const last = this.#done.findLastIndex(done => {
      steps += done.steps;
      return steps > MOST_STEPS;
    });
    const forgotten = new Set(this.#done.slice(0, last + 1));
    this.#done = this.#done.slice(last + 1);
    const { length } = this.#past;
    this.#past = this.#past.slice(
      this.#past.findLastIndex(past => forgotten.has(past)) + 1,
    );
    return this.#past.length < length;
  }

  /** The engine has gone back over it. */
  removeDone(entry: Entry): void {
    this.#done = this.#done.filter(done => done !== entry);
  }

  /** Drops a change that did not go through, and all that came after it. */
  dropFrom(entry: Entry): void {
    this.removeDone(entry);
    const index = this.#past.indexOf(entry);
    this.#past = index === -1 ? [] : this.#past.slice(0, index);
    this.#future = [];
  }

  undo(now: BudgetDocument): Entry | undefined {
    const entry = this.#past.pop();
    if (entry) this.#future.push(Object.assign(entry, { after: now }));
    return entry;
  }

  redo(): Undone | undefined {
    const entry = this.#future.pop();
    if (entry) this.#past.push(entry);
    return entry;
  }

  /** Puts what has no step of its own into every other state as well. */
  amend(before: BudgetDocument, after: BudgetDocument): void {
    const changed = Object.fromEntries(
      documentKeys
        .filter(key => before[key] !== after[key])
        .map(key => [key, after[key]]),
    ) as Partial<BudgetDocument>;
    for (const entry of this.#past) {
      entry.before = { ...entry.before, ...changed };
    }
    for (const entry of this.#future) {
      entry.before = { ...entry.before, ...changed };
      entry.after = { ...entry.after, ...changed };
    }
  }
}
