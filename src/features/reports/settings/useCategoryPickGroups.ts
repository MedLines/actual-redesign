import type { PickGroup } from './PickDialog';

import { useCategoryGroups } from '@/data';

type Options = { hasIncome: boolean; hasHidden: boolean };

/** The categories to pick from, under their groups. */
export function useCategoryPickGroups({
  hasIncome,
  hasHidden,
}: Options): PickGroup[] {
  const { data: groups = [] } = useCategoryGroups();
  return groups
    .filter(
      ({ is_income: isIncome, hidden }) =>
        (hasIncome || !isIncome) && (hasHidden || !hidden),
    )
    .map(({ id, name, categories }) => ({
      id,
      label: name,
      items: categories
        .filter(({ hidden }) => hasHidden || !hidden)
        .map(category => ({ id: category.id, label: category.name })),
    }))
    .filter(({ items }) => items.length > 0);
}
