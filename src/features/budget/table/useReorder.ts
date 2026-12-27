import { useCategoryCommands } from '../shared/useCategoryCommands';

import { useCategoryGroups } from '@/data';

type Place = 'before' | 'after' | 'inside';

/** The one it has to stand before, or `null` for the end. */
function targetOf(
  siblings: readonly { id: string }[],
  id: string,
  targetId: string,
  place: Place,
): string | null {
  if (place === 'inside') return null;
  if (place === 'before') return targetId;
  const others = siblings.filter(sibling => sibling.id !== id);
  const position = others.findIndex(sibling => sibling.id === targetId);
  return others[position + 1]?.id ?? null;
}

/** Puts a dragged category or group where it was dropped. */
export function useReorder() {
  const { data: groups = [] } = useCategoryGroups();
  const { moveCategory, moveGroup } = useCategoryCommands();

  return {
    dropCategory: (id: string, targetId: string, place: Place) => {
      const category = groups
        .flatMap(({ categories }) => categories)
        .find(each => each.id === id);
      const group = groups.find(each =>
        place === 'inside'
          ? each.id === targetId
          : each.categories.some(sibling => sibling.id === targetId),
      );
      if (!category || !group) return;
      void moveCategory(
        category,
        group,
        targetOf(group.categories, id, targetId, place),
      );
    },

    dropGroup: (id: string, targetId: string, place: Place) => {
      const group = groups.find(each => each.id === id);
      if (group) void moveGroup(group, targetOf(groups, id, targetId, place));
    },
  };
}
