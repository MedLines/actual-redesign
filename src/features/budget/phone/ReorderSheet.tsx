import { useTranslation } from 'react-i18next';

import { useCategoryCommands } from '../shared/useCategoryCommands';

import { useCategoryGroups } from '@/data';
import { ReorderableList, Sheet, Text } from '@/design-system';

type ReorderSheetProps = {
  /** The group whose categories move. Without one the groups themselves do. */
  groupId: string | null;
  isOpen: boolean;
  onClose: () => void;
};

/** The one that moved, and the one it stands before now. */
function findMove(before: readonly string[], after: readonly string[]) {
  const moved = after.find(id => {
    const others = (ids: readonly string[]) =>
      ids.filter(each => each !== id).join();
    return others(before) === others(after);
  });
  if (moved === undefined) return null;
  return { id: moved, targetId: after[after.indexOf(moved) + 1] ?? null };
}

/** Puts groups, or the categories of one group, in another order. */
export function ReorderSheet({ groupId, isOpen, onClose }: ReorderSheetProps) {
  const { t } = useTranslation();
  const { data: groups = [] } = useCategoryGroups();
  const { moveCategory, moveGroup } = useCategoryCommands();
  const group = groups.find(({ id }) => id === groupId);
  const items = group
    ? group.categories
    : groups.filter(({ is_income }) => !is_income);

  const reorder = (ids: string[]) => {
    const move = findMove(
      items.map(({ id }) => id),
      ids,
    );
    const item = items.find(({ id }) => id === move?.id);
    if (!move || !item) return;
    if (group) void moveCategory(item, group, move.targetId);
    else void moveGroup(item, move.targetId);
  };

  return (
    <Sheet
      title={
        group
          ? t('Reorder {{name}}', { name: group.name })
          : t('Reorder groups')
      }
      isOpen={isOpen}
      onOpenChange={onClose}
    >
      <ReorderableList
        label={t('Drag to change the order')}
        items={items.map(({ id, name }) => ({
          id,
          label: name,
          content: <Text>{name}</Text>,
        }))}
        onReorder={reorder}
      />
    </Sheet>
  );
}
