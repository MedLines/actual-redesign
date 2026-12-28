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

  get state() {
    return {
      canUndo: this.#past.length > 0,
      canRedo: this.#future.length > 0,
    };
  }

  add(entry: Entry): void {
    this.#past.push(entry);
    this.#future = [];
    this.trim();
  }

  clear(): void {
    this.#past = [];
    this.#future = [];
  }

  /** Forgets what the engine has forgotten, and says whether that was anything. */
  trim(): boolean {
    let steps = 0;
    const first = this.#past.findLastIndex(entry => {
      steps += entry.steps;
      return steps > MOST_STEPS;
    });
    this.#past = this.#past.slice(first + 1);
    return first !== -1;
  }

  /** Drops a change that did not go through, and all that came after it. */
  dropFrom(entry: Entry): void {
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
