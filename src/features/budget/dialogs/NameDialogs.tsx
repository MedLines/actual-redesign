import { useTranslation } from 'react-i18next';

import { budgetDialogs } from '../shared/budgetDialogs';

import { NameDialog } from './NameDialog';

import { useCategoryActions, useCategoryGroups } from '@/data';
import { useFormDialog } from '@/navigation';

/** Adds a group or a category, or gives one another name. */
export function NameDialogs() {
  const { t } = useTranslation();
  const addGroup = useFormDialog(budgetDialogs.addGroup);
  const addCategory = useFormDialog(budgetDialogs.addCategory);
  const rename = useFormDialog(budgetDialogs.rename);
  const actions = useCategoryActions();
  const { data: groups = [] } = useCategoryGroups();

  const group = groups.find(({ id }) => id === addCategory.itemId);
  const renamedGroup = groups.find(({ id }) => id === rename.itemId);
  const renamedCategory = groups
    .flatMap(({ categories }) => categories)
    .find(({ id }) => id === rename.itemId);
  const renamed = renamedGroup ?? renamedCategory;

  return (
    <>
      <NameDialog
        key={`group-${addGroup.key}`}
        title={t('Add group')}
        submitLabel={t('Add')}
        isOpen={addGroup.isOpen}
        onClose={addGroup.close}
        doneText={name => t('{{name}} is added', { name })}
        save={name => actions.createCategoryGroup({ name })}
      />
      {group && (
        <NameDialog
          key={`category-${addCategory.key}`}
          title={t('Add category')}
          submitLabel={t('Add')}
          isOpen={addCategory.isOpen}
          onClose={addCategory.close}
          doneText={name => t('{{name}} is added', { name })}
          save={name => actions.createCategory({ name, group_id: group.id })}
        />
      )}
      {renamed && (
        <NameDialog
          key={`rename-${rename.key}`}
          title={renamedGroup ? t('Rename group') : t('Rename category')}
          submitLabel={t('Rename')}
          startName={renamed.name}
          isOpen={rename.isOpen}
          onClose={rename.close}
          doneText={name => t('Renamed to {{name}}', { name })}
          save={name =>
            renamedGroup
              ? actions.updateCategoryGroup(renamed.id, { name })
              : actions.updateCategory(renamed.id, { name })
          }
        />
      )}
    </>
  );
}
