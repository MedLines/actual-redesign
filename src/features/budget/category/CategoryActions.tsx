import { useTranslation } from 'react-i18next';

import { ActionMenu } from '../menus/ActionMenu';
import { budgetDialogs } from '../shared/budgetDialogs';
import type { CategoryMonth } from '../shared/budgetMonth';
import { useCategoryCommands } from '../shared/useCategoryCommands';

import { useCategoryGroups, useIsReadOnly } from '@/data';
import { useDialog } from '@/navigation';

/** Renames, hides or deletes the category. */
export function CategoryActions({
  category,
  label,
}: {
  category: CategoryMonth;
  label: string;
}) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const rename = useDialog(budgetDialogs.rename);
  const remove = useDialog(budgetDialogs.remove);
  const moveToGroup = useDialog(budgetDialogs.moveToGroup);
  const { data: groups = [] } = useCategoryGroups();
  const hasOtherGroups =
    groups.filter(({ is_income }) => is_income === category.is_income).length >
    1;
  const { toggleCategory } = useCategoryCommands();
  if (isReadOnly) return null;
  return (
    <ActionMenu
      label={label}
      size="alone"
      align="end"
      groups={[
        [
          {
            id: 'rename',
            label: t('Rename'),
            onPress: () => rename.open(category.id),
          },
          ...(hasOtherGroups
            ? [
                {
                  id: 'move',
                  label: t('Move to another group'),
                  onPress: () => moveToGroup.open(category.id),
                },
              ]
            : []),
          {
            id: 'visibility',
            label: category.hidden ? t('Show') : t('Hide'),
            onPress: () => void toggleCategory(category),
          },
          {
            id: 'delete',
            label: t('Delete'),
            onPress: () => remove.open(category.id),
          },
        ],
      ]}
    />
  );
}
