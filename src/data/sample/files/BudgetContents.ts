import type { ImportedBudget } from '../../types';
import type { BudgetDocument } from '../document';

/** What a budget file holds, before it has a place on this device. */
export type BudgetContents = Omit<ImportedBudget, 'id'> & {
  document: BudgetDocument;
};
