import { useTranslation } from 'react-i18next';

import { budgetDialogs } from '../shared/budgetDialogs';
import { useCategoryCommands } from '../shared/useCategoryCommands';

import { useCategoryGroups } from '@/data';
import { ActionList, Dialog } from '@/design-system';
import { useFormDialog } from '@/navigation';

/** Puts a category in another group, for when dragging it there is not possible. */
export function MoveToGroupDialog() {
  const { t } = useTranslation();
  const { isOpen, itemId, close } = useFormDialog(budgetDialogs.moveToGroup);
  const { data: groups = [] } = useCategoryGroups();
  const { moveCategory } = useCategoryCommands();
  const category = groups
    .flatMap(({ categories }) => categories)
    .find(({ id }) => id === itemId);
  if (!category) return null;

  const others = groups.filter(
    group =>
      group.is_income === category.is_income && group.id !== category.group_id,
  );
  return (
    <Dialog
      title={t('Move {{name}} to', { name: category.name })}
      size="small"
      isOpen={isOpen}
      onOpenChange={close}
    >
      <ActionList
        label={t('Groups')}
        actions={others.map(group => ({
          id: group.id,
          label: group.name,
          onPress: () => {
            void moveCategory(category, group, null);
            close();
          },
        }))}
      />
    </Dialog>
  );
}
