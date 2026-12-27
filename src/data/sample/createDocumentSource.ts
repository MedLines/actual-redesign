import { createAccountSource } from './accounts/source';
import { createBudgetMonthSource } from './budget/source';
import { createCategorySource } from './categories';
import type { DocumentStore } from './DocumentStore';
import { createPayeeSource } from './payees';
import {
  createCustomReportSource,
  createDashboardSource,
  createFilterSource,
} from './reports/source';
import { createRuleSource } from './rules';
import { createScheduleSource } from './schedules/source';
import { createNoteSource, createTagSource } from './tags';
import { createTransactionSource } from './transactions/source';

/** Everything that is read from and written to the budget in the store itself. */
export function createDocumentSource(store: DocumentStore) {
  return {
    ...createAccountSource(store),
    ...createBudgetMonthSource(store),
    ...createCategorySource(store),
    ...createTransactionSource(store),
    ...createPayeeSource(store),
    ...createTagSource(store),
    ...createNoteSource(store),
    ...createRuleSource(store),
    ...createScheduleSource(store),
    ...createCustomReportSource(store),
    ...createDashboardSource(store),
    ...createFilterSource(store),
  };
}
