import { replaceEqualDeep } from '@tanstack/react-query';

import type { BudgetDocument } from '../sample/document';

/**
 * What was read, with every part that is as it was left in place. Screens draw
 * again when a part is another one, so this way nothing moves without a reason.
 */
export function keepSame(
  shown: BudgetDocument,
  read: BudgetDocument,
): BudgetDocument {
  return replaceEqualDeep(shown, read) as BudgetDocument;
}
