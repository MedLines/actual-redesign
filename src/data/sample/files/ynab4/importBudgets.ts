import type { BudgetDraft } from '../BudgetDraft';

import type { Ynab4Budget } from './types';

import { toCents } from '@/lib/money';
import { monthOf } from '@/lib/months';

/**
 * YNAB lists a category only in months in which something was budgeted, and how
 * it handles overspending holds until a later month says otherwise. So every
 * month gets every category.
 */
export function importBudgets(
  draft: BudgetDraft,
  { monthlyBudgets, masterCategories }: Ynab4Budget,
): void {
  const categoryIds = masterCategories
    .flatMap(({ subCategories }) => subCategories ?? [])
    .map(({ entityId }) => draft.idOf(entityId))
    .filter(id => id !== null);
  const carried = new Set<string>();
  const months = monthlyBudgets.toSorted((a, b) =>
    a.month.localeCompare(b.month),
  );

  for (const { month: firstDay, note, ...budget } of months) {
    const month = monthOf(firstDay);
    draft.setNote(`budget-${month}`, note);
    const amounts = new Map<string, number>();
    for (const category of budget.monthlySubCategoryBudgets) {
      const id = draft.idOf(category.categoryId);
      if (!id || category.isTombstone) continue;
      amounts.set(id, toCents(category.budgeted));
      draft.setNote(`${id}-${month}`, category.note);
      if (category.overspendingHandling === 'Confined') carried.add(id);
      if (category.overspendingHandling === 'AffectsBuffer') carried.delete(id);
    }
    draft.setBudgets(
      month,
      Object.fromEntries(
        categoryIds.map(id => [
          id,
          { amount: amounts.get(id) ?? 0, carryover: carried.has(id) },
        ]),
      ),
    );
  }
  const lastMonth = months.at(-1)?.month;
  if (lastMonth) draft.carryOverspendingAfter(monthOf(lastMonth), carried);
}
