import { useTranslation } from 'react-i18next';

import {
  type ConditionFieldId,
  filterFields,
  newCondition,
} from './conditionFields';
import {
  readFilterDialogItem,
  writeFilterDialogItem,
} from './filterDialogItem';
import { FilterForm } from './FilterForm';
import { useConditionNames } from './useConditionNames';

import {
  type FilterConditions,
  type TransactionFilter,
  useAccountGroups,
  useFilters,
} from '@/data';
import { Button, Menu, MenuItem, MenuSection } from '@/design-system';
import { useAfterClose, useFormDialog } from '@/navigation';

type FilterMenuProps = {
  value: FilterConditions;
  onChange: (value: FilterConditions) => void;
  /** What can be filtered on. Everything unless given. */
  fields?: readonly ConditionFieldId[];
  /** Its name in the address, for a page with a second set of filters. */
  dialogName?: string;
  /** In place of `onChange`, for a page that remembers which saved filter is on. */
  onPickSaved?: (filter: TransactionFilter) => void;
};

/** The Filter button: adds a filter, or puts a saved one on. `AppliedFilters` shows what is on. */
export function FilterMenu({
  value,
  onChange,
  fields = filterFields,
  dialogName = 'filter',
  onPickSaved,
}: FilterMenuProps) {
  const { t } = useTranslation();
  const { fieldName } = useConditionNames();
  const { data: saved = [] } = useFilters();
  const { data: accountGroups = [] } = useAccountGroups();
  const dialog = useFormDialog(dialogName);
  const afterClose = useAfterClose(dialog.isOpen);
  const item = readFilterDialogItem(dialog.itemId);
  const offered = fields.filter(
    id => id !== 'account_group' || accountGroups.length > 0,
  );
  return (
    <>
      <Menu
        label={t('Filter')}
        align="start"
        trigger={<Button icon="filter">{t('Filter')}</Button>}
      >
        {offered.map(id => (
          <MenuItem
            key={id}
            onPress={() =>
              dialog.open(writeFilterDialogItem({ kind: 'add', fieldId: id }))
            }
          >
            {fieldName(id)}
          </MenuItem>
        ))}
        {saved.length > 0 && (
          <MenuSection label={t('Saved filters')}>
            {saved.map(filter => {
              const { id, name, conditions, conditionsOp } = filter;
              return (
                <MenuItem
                  key={id}
                  icon="bookmark"
                  onPress={() => {
                    if (onPickSaved) onPickSaved(filter);
                    else onChange({ conditions, conditionsOp });
                  }}
                >
                  {name}
                </MenuItem>
              );
            })}
          </MenuSection>
        )}
      </Menu>
      {item?.kind === 'add' && (
        <FilterForm
          key={dialog.key}
          condition={newCondition(item.fieldId)}
          isOpen={dialog.isOpen}
          onClose={dialog.close}
          onSave={condition => {
            afterClose(() =>
              onChange({
                ...value,
                conditions: [...value.conditions, condition],
              }),
            );
            dialog.close();
          }}
        />
      )}
    </>
  );
}
