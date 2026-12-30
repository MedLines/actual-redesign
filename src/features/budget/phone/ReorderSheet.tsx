import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useCategoryCommands } from '../shared/useCategoryCommands';

import { useCategoryGroups } from '@/data';
import { media, ReorderableList, Sheet, Text, theme } from '@/design-system';

type ReorderSheetProps = {
  /** The group whose categories move. Without one the groups themselves do. */
  groupId: string | null;
  isOpen: boolean;
  onClose: () => void;
};

/** What was done is said below the last row, which stays in reach. */
const listClass = css({ [media.phone]: { marginBottom: theme.space[64] } });

/** Puts groups, or the categories of one group, in another order. */
export function ReorderSheet({ groupId, isOpen, onClose }: ReorderSheetProps) {
  const { t } = useTranslation();
  const { data: groups = [] } = useCategoryGroups();
  const { moveCategory, moveGroup } = useCategoryCommands();
  const group = groups.find(({ id }) => id === groupId);
  const items = group
    ? group.categories
    : groups.filter(({ is_income }) => !is_income);

  const reorder = (ids: string[], movedId: string) => {
    const item = items.find(({ id }) => id === movedId);
    if (!item) return;
    const nextId = ids[ids.indexOf(movedId) + 1] ?? null;
    if (group) void moveCategory(item, group, nextId);
    else void moveGroup(item, nextId);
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
      <div className={listClass}>
        <ReorderableList
          label={t('Drag to change the order')}
          items={items.map(({ id, name }) => ({
            id,
            label: name,
            content: <Text>{name}</Text>,
          }))}
          onReorder={reorder}
        />
      </div>
    </Sheet>
  );
}
