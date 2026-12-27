import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  readFilterDialogItem,
  writeFilterDialogItem,
} from './filterDialogItem';
import { FilterForm } from './FilterForm';
import { useConditionText } from './useConditionText';

import type { FilterConditions, RuleCondition } from '@/data';
import { FilterBar } from '@/design-system';
import { useAfterClose, useFormDialog } from '@/navigation';

type AppliedFiltersProps = {
  value: FilterConditions;
  onChange: (value: FilterConditions) => void;
  surface?: 'card' | 'page';
  /** At the end, such as saving the filters. */
  actions?: ReactNode;
  /** Its name in the address, for a page with a second set of filters. */
  dialogName?: string;
};

/** The filters that are on. Press one to change it. Shows nothing without filters. */
export function AppliedFilters({
  value,
  onChange,
  surface,
  actions,
  dialogName = 'filter',
}: AppliedFiltersProps) {
  const { t } = useTranslation();
  const textOf = useConditionText();
  const dialog = useFormDialog(dialogName);
  const afterClose = useAfterClose(dialog.isOpen);
  const item = readFilterDialogItem(dialog.itemId);
  const editedIndex = item?.kind === 'edit' ? item.index : -1;
  const edited = value.conditions[editedIndex];

  const replace = (index: number, ...next: RuleCondition[]) =>
    onChange({
      ...value,
      conditions: value.conditions.toSpliced(index, 1, ...next),
    });

  return (
    <>
      <FilterBar
        surface={surface}
        match={value.conditionsOp}
        filters={value.conditions.map((condition, index) => ({
          id: String(index),
          label: t('{{field}} {{comparison}} {{value}}', {
            ...textOf(condition),
          }).trim(),
        }))}
        onMatchChange={conditionsOp => onChange({ ...value, conditionsOp })}
        onEdit={id =>
          dialog.open(
            writeFilterDialogItem({ kind: 'edit', index: Number(id) }),
          )
        }
        onRemove={id => replace(Number(id))}
        onClear={() => onChange({ conditions: [], conditionsOp: 'and' })}
        actions={actions}
      />
      {edited && (
        <FilterForm
          key={dialog.key}
          condition={edited}
          isOpen={dialog.isOpen}
          onClose={dialog.close}
          onSave={condition => {
            afterClose(() => replace(editedIndex, condition));
            dialog.close();
          }}
          onRemove={() => {
            afterClose(() => replace(editedIndex));
            dialog.close();
          }}
        />
      )}
    </>
  );
}
