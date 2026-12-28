import type { BudgetDocument } from '../../sample/document';
import type { UndoState } from '../../types';

import { type SavedWrite, writes } from './allWrites';
import { writeAmounts } from './amounts';
import { Batch, type Part, toJob } from './Batch';
import type { BudgetWriterOptions } from './BudgetWriterOptions';
import { draftChange } from './draft';
import { Gate } from './Gate';
import { goThroughSteps } from './goThroughSteps';
import { type Entry, History, MOST_STEPS } from './History';
import { lost, SaveQueue } from './SaveQueue';
import type { Write, WriteArgs, WriteResult } from './writes';

const nothing = () => undefined;

/**
 * Changes a budget from Actual. The screen gets each change at once from our own
 * copy, and the engine gets it right after.
 */
export class BudgetWriter {
  readonly #options: BudgetWriterOptions;
  readonly #history = new History();
  /** Closed while Actual makes something with an id of its own, or goes back. */
  readonly #gate = new Gate();
  readonly #queue: SaveQueue;
  #batch: Batch | null = null;
  #batchRun: Promise<unknown> | null = null;

  constructor(options: BudgetWriterOptions) {
    this.#options = options;
    this.#queue = new SaveQueue(options, this.#history, this.#gate);
  }

  /** Whether the engine has everything that the screen shows. */
  get isSettled(): boolean {
    return this.#queue.waiting === 0;
  }

  /** `false` after a change was lost, until another one is saved. */
  get isSaved(): boolean {
    return !this.#queue.hasFailed;
  }

  /** `false` while the changes would be gone after a reload. */
  get isKept(): boolean {
    return this.#queue.isKept;
  }

  get undoState(): UndoState {
    return this.#history.state;
  }

  /**
   * Waits until the engine has everything, also of a batch that still runs.
   * Rejects when a change is lost.
   */
  async settle(): Promise<void> {
    const { losses } = this.#queue;
    while (this.#batchRun) {
      await this.#batchRun;
      await this.#queue.settle();
    }
    await this.flush();
    if (losses !== this.#queue.losses) throw lost();
  }

  /** The same for what was given to the engine. Inside a batch only this ends. */
  async flush(): Promise<void> {
    const { losses } = this.#queue;
    await this.#queue.settle();
    if (losses !== this.#queue.losses) throw lost();
  }

  /** Lets the engine work out every number again. */
  async refresh(): Promise<void> {
    await this.#queue.add({
      rereads: true,
      run: async send => send('reset-budget-cache'),
    });
  }

  /** For another budget, or the same one when Actual has opened it again. */
  reset(): void {
    this.#history.clear();
    this.#queue.reset();
    this.#queue.publish();
  }

  async write<Name extends SavedWrite>(
    name: Name,
    args: WriteArgs<Name>,
  ): Promise<WriteResult<Name>> {
    while (this.#gate.closed) await this.#gate.closed;
    const { store } = this.#options;
    const write = writes[name] as unknown as Write<Name>;
    const { waits, hasNoStep } = write;
    const before = store.document;
    const draft = draftChange(before, store.today, name, args);
    const { after } = draft;
    if (after === before) return draft.result;

    const batch = this.#batch;
    const part: Part = {
      ...{ before, after, answer: draft.result, hasNoStep },
      rereads: write.rereads,
      together: write.goesTogether ? write.run : undefined,
      run: change => write.run(change, ...args),
    };
    const entry = batch?.entry ?? { before, steps: 0, rereads: false };
    const isStep = !hasNoStep && !batch;
    if (waits) {
      draft.result.catch(nothing);
      if (batch) this.#send(batch).forEach(saved => saved.catch(nothing));
      const saved = this.#save(part, entry);
      return this.#gate.closeFor(
        saved.then(async result => {
          if (isStep) this.#history.add(entry);
          if (hasNoStep) this.#history.amend(before, store.document);
          this.#queue.publish();
          return (result ?? (await draft.result)) as WriteResult<Name>;
        }),
      );
    }
    if (isStep) this.#history.add(entry);
    if (hasNoStep) this.#history.amend(before, after);
    store.show(after);
    if (batch) batch.add(part);
    // The screen says so when it could not be saved.
    else this.#save(part, entry).catch(nothing);
    return draft.result;
  }

  /** Makes every change inside `run` one step. A failure takes them all back. */
  async batch(run: () => Promise<void>): Promise<void> {
    if (this.#batch) return run();
    while (this.#gate.closed) await this.#gate.closed;
    const running = this.#runBatch(run);
    const settled = running.catch(nothing);
    this.#batchRun = settled;
    try {
      await running;
    } finally {
      if (this.#batchRun === settled) this.#batchRun = null;
    }
  }

  async #runBatch(run: () => Promise<void>): Promise<void> {
    const { store } = this.#options;
    const { document } = store;
    const { losses } = this.#queue;
    const batch = new Batch(document);
    const isLost = () => losses !== this.#queue.losses;
    let isTooLong = false;
    let saved: Promise<unknown>[] = [];
    this.#batch = batch;
    try {
      await store.batch(async () => {
        await run();
        if (isLost()) throw lost();
      });
      // Actual does not remember this many, nor what came before them.
      isTooLong = batch.leastSteps > MOST_STEPS;
      saved = this.#send(batch);
    } catch (error) {
      // The screen is back at what it was, also when that was lost since.
      if (isLost()) await this.#gate.closeFor(this.#showSaved());
      else if (batch.isSaved) await this.#queue.revert(batch.entry);
      throw error;
    } finally {
      this.#batch = null;
    }
    if (isTooLong) this.#history.clear();
    else if (store.document !== document) this.#history.add(batch.entry);
    this.#queue.publish();
    // How many steps it takes is only known once it is saved.
    if (batch.writes > MOST_STEPS && !isTooLong) await Promise.all(saved);
    else saved.forEach(part => part.catch(nothing));
  }

  async undo(): Promise<void> {
    while (this.#gate.closed) await this.#gate.closed;
    // It may push older steps out of the engine's memory, so there is less to undo.
    if (this.#queue.isBehind) await this.#gate.closeFor(this.#queue.settle());
    const { store } = this.#options;
    const { document } = store;
    const entry = this.#history.undo(document);
    if (!entry) return;
    store.show(entry.before);
    this.#repeat('undo', entry, document, entry.before);
  }

  async redo(): Promise<void> {
    while (this.#gate.closed) await this.#gate.closed;
    const entry = this.#history.redo();
    if (!entry) return;
    this.#options.store.show(entry.after);
    this.#repeat('redo', entry, entry.before, entry.after);
  }

  #save(part: Part, entry: Entry): Promise<unknown> {
    return this.#queue.add(toJob(part, entry, this.#options.loadEngine));
  }

  #send(batch: Batch): Promise<unknown>[] {
    return batch.take().map(part => this.#save(part, batch.entry));
  }

  async #showSaved(): Promise<void> {
    await this.#queue.settle();
    await this.#queue.showSaved();
  }

  #repeat(
    direction: 'undo' | 'redo',
    entry: Entry,
    from: BudgetDocument,
    to: BudgetDocument,
  ): void {
    const run = async () => {
      const engine = await this.#options.loadEngine();
      // It is saved by now, so its steps are known.
      await goThroughSteps(engine, direction, entry.steps, entry);
      if (entry.hasAmounts) await writeAmounts(engine, from, to);
      if (direction === 'undo') this.#history.removeDone(entry);
      else this.#history.addDone(entry);
    };
    this.#queue.add({ rereads: entry.rereads, run }).catch(nothing);
  }
}
