import { useMemo } from 'react';

import { groupHues, iconForCategoryName } from './categoryIcons';

import { useCategoryGroups } from '@/data';
import type { Hue, IconName } from '@/design-system';

export type CategoryPicture = {
  hue: Hue;
  /** Without it `CategoryIcon` shows the first letter of the name. */
  icon?: IconName;
  name?: string;
};

const noCategory: CategoryPicture = { hue: 'gray', icon: 'tag' };
const income: CategoryPicture = { hue: 'gray', icon: 'arrow-down-left' };

/** The colour and drawing of a category, the same on every screen. */
export function useCategoryPicture(): (
  categoryId: string | null,
) => CategoryPicture {
  const { data: groups } = useCategoryGroups();
  return useMemo(() => {
    const pictures = new Map<string, CategoryPicture>();
    const expenseGroups = (groups ?? []).filter(group => !group.is_income);
    for (const group of groups ?? []) {
      const position = expenseGroups.indexOf(group);
      const hue = groupHues[position % groupHues.length] ?? 'gray';
      for (const { id, name } of group.categories) {
        pictures.set(
          id,
          group.is_income
            ? income
            : { hue, icon: iconForCategoryName(name), name },
        );
      }
    }
    return categoryId => pictures.get(categoryId ?? '') ?? noCategory;
  }, [groups]);
}
