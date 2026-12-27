import { isMonth } from '@/lib/months';

/** One category in one month, for dialogs that keep both in the address. */
export type CategoryMonthRef = { month: string; categoryId: string };

export function toItemId({ month, categoryId }: CategoryMonthRef): string {
  return `${month}/${categoryId}`;
}

export function fromItemId(itemId: string | null): CategoryMonthRef | null {
  if (itemId === null) return null;
  const month = itemId.slice(0, 7);
  const categoryId = itemId.slice(8);
  return isMonth(month) && categoryId !== '' ? { month, categoryId } : null;
}
