import type { BudgetSource } from '../../BudgetSource';
import { BudgetSourceError } from '../../BudgetSourceError';
import { createDocumentSource } from '../../sample/createDocumentSource';
import type { BudgetDocument } from '../../sample/document';
import { DocumentStore } from '../../sample/DocumentStore';

import type { WriteArgs, WriteName, WriteResult } from './writes';

/** Changes numbers in every month, so it is left to Actual. */
const BUDGET_TYPE = 'budgetType';

type Draft<Name extends WriteName> = {
  after: BudgetDocument;
  /** Rejects when the change is refused, and then nothing has changed. */
  result: Promise<WriteResult<Name>>;
};

function createDraftSource(store: DocumentStore): Partial<BudgetSource> {
  return {
    ...createDocumentSource(store),
    async setPreference(id, value) {
      if (id === BUDGET_TYPE) {
        throw new BudgetSourceError(
          'not-supported',
          'This changes the numbers',
        );
      }
      store.update(document => {
        const { [id]: _previous, ...others } = document.preferences;
        const preferences =
          value === undefined ? others : { ...others, [id]: value };
        return { ...document, preferences };
      });
    },
  };
}

/** Makes a change on a copy, to see what comes of it or whether it is refused. */
export function draftChange<Name extends WriteName>(
  document: BudgetDocument,
  today: string,
  name: Name,
  args: WriteArgs<Name>,
): Draft<Name> {
  // Payments that are due are left for Actual to post when it opens the budget.
  const store = new DocumentStore(document, { today, settlesSchedules: false });
  const method = createDraftSource(store)[name] as (
    ...args: WriteArgs<Name>
  ) => Promise<WriteResult<Name>>;
  // A method changes the document before it first waits for anything.
  const result = method(...args);
  return { after: store.document, result };
}
