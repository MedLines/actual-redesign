/** What the dialog starts with: everything, one month, or one transaction. */
export type CategorizeItem = { month?: string; transactionId?: string };

export function readCategorizeItem(item: string | null): CategorizeItem {
  if (item === null) return {};
  return /^\d{4}-\d{2}$/.test(item) ? { month: item } : { transactionId: item };
}
