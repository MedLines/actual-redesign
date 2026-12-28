import type { ChangeListener, DataKind } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import type { UndoState } from '../types';

import { type BudgetDocument, changedKinds, emptyDocument } from './document';

const MAX_UNDO_STEPS = 100;

type DocumentStoreOptions = {
  today: string;
  /** Called after every change, so the document can be kept somewhere. */
  onChange?: (document: BudgetDocument) => void;
  /** Whether schedules move on and post by themselves. Actual does it for its own budgets. */
  settlesSchedules?: boolean;
};

/** Holds the open budget, its undo steps and who wants to hear about changes. */
export class DocumentStore {
  #today: string;
  /** The empty document stands for no open budget. */
  #document: BudgetDocument;
  #past: BudgetDocument[] = [];
  #future: BudgetDocument[] = [];
  #listeners = new Set<ChangeListener>();
  #onChange: (document: BudgetDocument) => void;
  readonly #settlesSchedules: boolean;
  /** The document before the batch that is running, if one is. */
  #batchStart: BudgetDocument | null = null;

  constructor(document: BudgetDocument, options: DocumentStoreOptions) {
    this.#document = document;
    this.#today = options.today;
    this.#onChange = options.onChange ?? (() => undefined);
    this.#settlesSchedules = options.settlesSchedules ?? true;
  }

  /** The day the open budget is read on. */
  get today(): string {
    return this.#today;
  }

  get document(): BudgetDocument {
    return this.#document;
  }

  get isOpen(): boolean {
    return this.#document !== emptyDocument;
  }

  /** Whether a change also moves the schedules that it pays. */
  get settlesSchedules(): boolean {
    return this.#settlesSchedules;
  }

  /** Replaces the document as one step that can be undone. */
  update(change: (document: BudgetDocument) => BudgetDocument): void {
    const before = this.#requireOpen();
    this.#document = change(before);
    if (!this.#batchStart) this.#commit(before);
  }

  /**
   * Changes the document without a step to undo. Earlier and later steps get the
   * same change, so that undoing something else does not take it back.
   */
  amend(change: (document: BudgetDocument) => BudgetDocument): void {
    const before = this.#requireOpen();
    this.#document = change(before);
    this.#past = this.#past.map(change);
    this.#future = this.#future.map(change);
    const kinds = changedKinds(before, this.#document);
    if (kinds.size > 0) this.#publish(kinds);
  }

  /** Makes every update inside `run` one step. A failure takes them all back. */
  async batch(run: () => Promise<void>): Promise<void> {
    if (this.#batchStart) return run();
    const before = this.#document;
    this.#batchStart = before;
    try {
      await run();
    } catch (error) {
      this.#document = before;
      throw error;
    } finally {
      this.#batchStart = null;
    }
    this.#commit(before);
  }

  /** Shows another state of the open budget, whose history is kept elsewhere. */
  show(document: BudgetDocument): void {
    const before = this.#document;
    this.#document = document;
    if (!this.#batchStart) this.#publish(changedKinds(before, document));
  }

  /** Opens another document, to be read on `today`. Its history starts empty. */
  replace(document: BudgetDocument, today = this.#today): void {
    this.#today = today;
    const kinds = changedKinds(this.#document, document);
    this.#document = document;
    this.#past = [];
    this.#future = [];
    this.notify(kinds.add('history'));
  }

  get undoState(): UndoState {
    return {
      canUndo: this.#past.length > 0,
      canRedo: this.#future.length > 0,
    };
  }

  undo(): void {
    this.#step(this.#past, this.#future);
  }

  redo(): void {
    this.#step(this.#future, this.#past);
  }

  subscribe(listener: ChangeListener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  notify(kinds: ReadonlySet<DataKind>): void {
    for (const listener of this.#listeners) listener(kinds);
  }

  #requireOpen(): BudgetDocument {
    if (!this.isOpen) {
      throw new BudgetSourceError('no-budget-open', 'No budget is open');
    }
    return this.#document;
  }

  #step(from: BudgetDocument[], to: BudgetDocument[]): void {
    const target = from.pop();
    if (!target) return;
    const before = this.#document;
    to.push(before);
    this.#document = target;
    this.#publish(changedKinds(before, target));
  }

  #commit(before: BudgetDocument): void {
    const kinds = changedKinds(before, this.#document);
    if (kinds.size === 0) {
      this.#document = before;
      return;
    }
    this.#past.push(before);
    if (this.#past.length > MAX_UNDO_STEPS) this.#past.shift();
    this.#future = [];
    this.#publish(kinds);
  }

  #publish(kinds: Set<DataKind>): void {
    this.#onChange(this.#document);
    this.notify(kinds.add('history'));
  }
}
