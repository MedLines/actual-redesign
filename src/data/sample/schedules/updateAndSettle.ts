import type { BudgetDocument } from '../document';
import type { DocumentStore } from '../DocumentStore';

import { settleSchedules } from './settleSchedules';

/** One change, together with what it does to the schedules it pays. */
export function updateAndSettle(
  store: DocumentStore,
  change: (document: BudgetDocument) => BudgetDocument,
): void {
  store.update(document => {
    const changed = change(document);
    return store.settlesSchedules
      ? settleSchedules(changed, store.today)
      : changed;
  });
}
