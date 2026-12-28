import type { BudgetSource } from '../../BudgetSource';

import { type SavedWrite, writes } from './allWrites';
import type { BudgetWriter } from './BudgetWriter';
import type { WriteArgs } from './writes';

type SavedWrites = Pick<BudgetSource, SavedWrite>;

/** Everything that changes a budget from Actual, each through the same queue. */
export function answerWrites(writer: BudgetWriter) {
  const names = Object.keys(writes) as SavedWrite[];
  const methods = names.map(name => [
    name,
    (...args: WriteArgs<typeof name>) => writer.write(name, args),
  ]);
  return {
    ...(Object.fromEntries(methods) as SavedWrites),
    batchBudgetUpdates: (update: () => Promise<void>) => writer.batch(update),
    resetBudgetCache: () => writer.refresh(),
    getUndoState: async () => writer.undoState,
    undo: () => writer.undo(),
    redo: () => writer.redo(),
  } satisfies Partial<BudgetSource>;
}
