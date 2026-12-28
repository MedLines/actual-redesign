import { useTranslation } from 'react-i18next';

import { useConditionText } from './useConditionText';

import {
  type FilterConditions,
  type TransactionFilter,
  useFilterActions,
  useFilters,
} from '@/data';
import { Button, Menu, MenuDivider, MenuItem } from '@/design-system';
import { NameDialog, useUndoToast } from '@/features/shared';
import { useAfterClose, useFormDialog } from '@/navigation';

type SavedFilterActionsProps = {
  value: FilterConditions;
  onChange: (value: FilterConditions) => void;
  /** The saved filter that was put on. The filters may have changed since. */
  savedId: string | null;
  onSavedIdChange: (id: string | null) => void;
};

const textOf = ({ conditions, conditionsOp }: FilterConditions) =>
  JSON.stringify([conditions, conditions.length > 1 ? conditionsOp : 'and']);

/** Saves the filters that are on, or keeps a saved one up to date. */
export function SavedFilterActions({
  value,
  onChange,
  savedId,
  onSavedIdChange,
}: SavedFilterActionsProps) {
  const { t } = useTranslation();
  const { data: filters = [] } = useFilters();
  const { createFilter, updateFilter, deleteFilter } = useFilterActions();
  const describe = useConditionText();
  const dialog = useFormDialog('save-filter');
  const showUndoToast = useUndoToast();
  const afterClose = useAfterClose(dialog.isOpen);
  const saved =
    filters.find(({ id }) => id === savedId) ??
    filters.find(filter => textOf(filter) === textOf(value));
  const isChanged = saved !== undefined && textOf(saved) !== textOf(value);
  const isRenaming = dialog.itemId !== null && saved !== undefined;

  const save = async (name: string) => {
    if (isRenaming) {
      await updateFilter(saved.id, { name });
      showUndoToast(t('The filter is now called {{name}}', { name }), () =>
        updateFilter(saved.id, { name: saved.name }),
      );
      return;
    }
    const id = await createFilter({ name, ...value });
    afterClose(() => onSavedIdChange(id));
    showUndoToast(t('{{name}} is saved under Filter', { name }), async () => {
      onSavedIdChange(null);
      await deleteFilter(id);
    });
  };
  const update = async ({
    id,
    name,
    conditions,
    conditionsOp,
  }: TransactionFilter) => {
    await updateFilter(id, value);
    showUndoToast(t('{{name}} is updated', { name }), () =>
      updateFilter(id, { conditions, conditionsOp }),
    );
  };
  const remove = async (id: string, name: string) => {
    onSavedIdChange(null);
    await deleteFilter(id);
    showUndoToast(t('{{name}} is deleted', { name }));
  };
  const suggestedName = value.conditions
    .map(condition => describe(condition).value)
    .join(', ')
    .slice(0, 40);

  return (
    <>
      {saved ? (
        <Menu
          label={saved.name}
          align="start"
          trigger={
            <Button size="small" icon="bookmark" endIcon="chevron-down">
              {saved.name}
            </Button>
          }
        >
          {isChanged && (
            <>
              <MenuItem onPress={() => void update(saved)}>
                {t('Update')}
              </MenuItem>
              <MenuItem onPress={() => onChange(saved)}>
                {t('Go back to the saved one')}
              </MenuItem>
              <MenuItem onPress={() => dialog.open()}>
                {t('Save as a new filter')}
              </MenuItem>
              <MenuDivider />
            </>
          )}
          <MenuItem onPress={() => dialog.open(saved.id)}>
            {t('Rename')}
          </MenuItem>
          <MenuItem onPress={() => void remove(saved.id, saved.name)}>
            {t('Delete')}
          </MenuItem>
        </Menu>
      ) : (
        <Button size="small" icon="bookmark" onPress={() => dialog.open()}>
          {t('Save filter')}
        </Button>
      )}
      <NameDialog
        key={dialog.key}
        title={isRenaming ? t('Rename the filter') : t('Save filter')}
        savedName={isRenaming ? saved.name : ''}
        suggestedName={isRenaming ? undefined : suggestedName}
        submitLabel={isRenaming ? t('Rename') : t('Save')}
        isOpen={dialog.isOpen}
        onSave={save}
        onClose={dialog.close}
      />
    </>
  );
}
