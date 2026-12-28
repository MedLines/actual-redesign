import { BudgetSourceError } from '../../BudgetSourceError';
import type { Send } from '../engine';

import { writeAmounts } from './amounts';
import type { BudgetWriterOptions } from './BudgetWriterOptions';
import type { Gate } from './Gate';
import { goThroughSteps } from './goThroughSteps';
import { type Entry, type History, MOST_STEPS } from './History';

export type Job = {
  run: (send: Send) => Promise<unknown>;
  /** Gets the steps that the job makes. Missing when it makes none. */
  entry?: Entry;
  rereads?: boolean;
};

/**
 * Gives the engine one change at a time. When all are saved the engine is asked
 * what it made of them, and that is what stays.
 */
export class SaveQueue {
  readonly #options: BudgetWriterOptions;
  readonly #history: History;
  readonly #gate: Gate;
  #last: Promise<unknown> = Promise.resolve();
  #waiting = 0;
  /** The changes that are on their way, once for each part. */
  #saving: Entry[] = [];
  #rereads = false;
  /** How often a change was lost, as the ones after it were made on top. */
  #losses = 0;
  #hasFailed = false;
  #isKept = true;

  constructor(options: BudgetWriterOptions, history: History, gate: Gate) {
    this.#options = options;
    this.#history = history;
    this.#gate = gate;
  }

  /** How many changes the engine does not have yet. */
  get waiting(): number {
    return this.#waiting;
  }

  get losses(): number {
    return this.#losses;
  }

  /** Whether a change is still on its way that the screen has taken back. */
  get isBehind(): boolean {
    return this.#saving.some(entry => !this.#history.has(entry));
  }

  /** `false` while the changes would be gone after a reload. */
  get isKept(): boolean {
    return this.#isKept;
  }

  /** Whether the last change was lost. */
  get hasFailed(): boolean {
    return this.#hasFailed;
  }

  async settle(): Promise<void> {
    while (this.#waiting > 0) await this.#last;
  }

  /** For another budget. */
  reset(): void {
    this.#hasFailed = false;
    this.#rereads = false;
    this.#isKept = true;
  }

  add(job: Job): Promise<unknown> {
    if (this.#waiting === 0) this.#options.onWaiting();
    this.#waiting++;
    if (job.entry) this.#saving.push(job.entry);
    const losses = this.#losses;
    const result = this.#last.then(() => this.#run(job, losses));
    this.#last = result.catch(() => undefined);
    return result;
  }

  /** Takes back a change that only went through in part. */
  async revert(entry: Entry): Promise<void> {
    await this.add({
      // What the engine has forgotten by now stays, and then it is shown.
      rereads: entry.rereads || entry.steps > MOST_STEPS,
      run: async () => {
        await this.#goBack(entry.steps, entry);
        this.#history.removeDone(entry);
      },
    });
  }

  /** Shows what the engine has, whatever is on screen. */
  async showSaved(): Promise<void> {
    const { store, read } = this.#options;
    store.show(await read());
  }

  async #goBack(steps: number, entry: Entry | undefined): Promise<void> {
    const engine = await this.#options.loadEngine();
    await goThroughSteps(engine, 'undo', steps, entry);
    if (!entry?.hasAmounts) return;
    const now = await this.#options.read(this.#options.store.document);
    await writeAmounts(engine, now, entry.before);
  }

  async #run({ run, entry, rereads }: Job, losses: number): Promise<unknown> {
    let steps = 0;
    try {
      if (losses !== this.#losses) throw lost();
      const { send } = await this.#options.loadEngine();
      const counted = (async (...args: Parameters<Send>) => {
        const answer = await send(...args);
        // Holding money says `false` when there was none to hold.
        if (answer !== false) steps++;
        return answer;
      }) as Send;
      const result = await run(counted);
      if (entry) entry.steps += steps;
      steps = 0;
      const hasForgotten = entry ? this.#history.addDone(entry) : false;
      const isBetter = this.#hasFailed;
      this.#hasFailed = false;
      this.#rereads ||= rereads ?? false;
      if (hasForgotten || isBetter) this.publish();
      if (this.#waiting === 1) await this.#readBack();
      return result;
    } catch (error) {
      if (losses === this.#losses) {
        await this.#gate.closeFor(this.#takeBack(steps, entry));
      }
      throw error;
    } finally {
      if (this.#waiting === 1) await this.#keep();
      this.#waiting--;
      if (entry) this.#saving.splice(this.#saving.indexOf(entry), 1);
      if (this.#waiting === 0) this.#options.onSettled();
    }
  }

  /**
   * Has the browser keep what is saved. Without a newer kind of storage, as in a
   * private window of Safari, the engine would only write it a second later.
   */
  async #keep(): Promise<void> {
    const before = this.#isKept;
    try {
      const { send } = await this.#options.loadEngine();
      await send('storage-flush');
      this.#isKept = true;
    } catch {
      // There is no room. The engine still has it, until the page is closed.
      this.#isKept = false;
    }
    if (before !== this.#isKept) this.publish();
  }

  /** Says that what can be undone, or whether all is saved, is another now. */
  publish(): void {
    this.#options.store.notify(new Set(['history']));
  }

  async #readBack(): Promise<void> {
    const { store, read } = this.#options;
    const document = await read(this.#rereads ? undefined : store.document);
    // What was changed since is read when that is saved.
    if (this.#waiting > 1) return;
    this.#rereads = false;
    if (document !== store.document) store.show(document);
  }

  /** Shows what the engine has after a change that did not go through. */
  async #takeBack(steps: number, entry: Entry | undefined): Promise<void> {
    this.#losses++;
    this.#hasFailed = true;
    try {
      await this.#goBack(steps + (entry?.steps ?? 0), entry);
    } finally {
      if (entry) this.#history.dropFrom(entry);
      else this.#history.clear();
      await this.showSaved();
      this.publish();
    }
  }
}

export function lost(): BudgetSourceError {
  return new BudgetSourceError('not-saved', 'An earlier change was not saved');
}
