import { useTranslation } from 'react-i18next';

import { useWrite } from './useWrite';

import { type CategoryGroup, useCategoryActions } from '@/data';

type Named = { id: string; name: string; hidden: boolean };
type Group = Pick<CategoryGroup, 'id' | 'name'>;

/** Hides, sorts and moves categories and groups. Each change can be undone. */
export function useCategoryCommands() {
  const { t } = useTranslation();
  const actions = useCategoryActions();
  const write = useWrite();

  const visibilityText = ({ name, hidden }: Named) =>
    hidden
      ? t('{{name}} is shown again', { name })
      : t('{{name}} is hidden', { name });
  const movedText = (name: string) => t('{{name}} moved', { name });

  return {
    toggleCategory: (category: Named) =>
      write(
        () => actions.updateCategory(category.id, { hidden: !category.hidden }),
        visibilityText(category),
      ),

    toggleGroup: (group: Named) =>
      write(
        () => actions.updateCategoryGroup(group.id, { hidden: !group.hidden }),
        visibilityText(group),
      ),

    sort: ({ id, name }: Group, direction: 'asc' | 'desc') =>
      write(
        () => actions.sortCategories(id, direction),
        t('{{name}} is sorted', { name }),
      ),

    /** Puts the category before another, or last when `targetId` is `null`. */
    moveCategory: (
      category: { id: string; name: string },
      group: { id: string; name: string },
      targetId: string | null,
    ) =>
      write(
        () => actions.moveCategory(category.id, group.id, targetId),
        movedText(category.name),
      ),

    moveGroup: (group: { id: string; name: string }, targetId: string | null) =>
      write(
        () => actions.moveCategoryGroup(group.id, targetId),
        movedText(group.name),
      ),
  };
}
