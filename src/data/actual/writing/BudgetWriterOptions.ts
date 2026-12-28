import type { BudgetDocument } from '../../sample/document';
import type { DocumentStore } from '../../sample/DocumentStore';
import type { Engine } from '../engine';

export type BudgetWriterOptions = {
  store: DocumentStore;
  loadEngine: () => Promise<Engine>;
  /** Reads from the engine what it has now. `known` need not be read again. */
  read: (known?: BudgetDocument) => Promise<BudgetDocument>;
  /** Called when the first change starts to wait for the engine. */
  onWaiting: () => void;
  /** Called when the engine has everything. */
  onSettled: () => void;
};
