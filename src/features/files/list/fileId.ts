import type { BudgetFile } from '@/data';

/** One id for a budget, also when it is only on the server. */
export function fileIdOf({ id, cloudFileId }: BudgetFile): string {
  return id ?? cloudFileId ?? '';
}
