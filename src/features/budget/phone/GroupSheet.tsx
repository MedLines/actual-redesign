import { useTranslation } from 'react-i18next';

import { closingAfter } from '../menus/actionTypes';
import { useGroupActions } from '../menus/useGroupActions';
import { budgetDialogs } from '../shared/budgetDialogs';

import { type CategoryGroupMonth, useIsReadOnly } from '@/data';
import { ActionList, Facts, Sheet } from '@/design-system';
import { useDialog } from '@/navigation';

type GroupSheetProps = {
  group: CategoryGroupMonth;
  month: string;
  isOpen: boolean;
  onClose: () => void;
};

/** The totals of a group and everything that can be done with it. */
export function GroupSheet({ group, month, isOpen, onClose }: GroupSheetProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const reorder = useDialog(budgetDialogs.reorder);
  const actions = useGroupActions(group, month).flat();
  const reorderCategories = {
    id: 'reorder',
    label: t('Reorder categories'),
    opensDialog: true,
    onPress: () => reorder.open(group.id),
  };
  // Deleting stays last. Income has no such action.
  const position = group.is_income ? actions.length : -1;
  const allActions =
    group.categories.length > 1 && !isReadOnly
      ? actions.toSpliced(position, 0, reorderCategories)
      : actions;
  const facts = group.is_income
    ? [{ id: 'received', label: t('Received'), value: group.received }]
    : [
        { id: 'budgeted', label: t('Budgeted'), value: group.budgeted },
        { id: 'spent', label: t('Spent'), value: 0 - group.spent },
        { id: 'balance', label: t('Balance'), value: group.balance },
      ];
  return (
    <Sheet title={group.name} isOpen={isOpen} onOpenChange={onClose}>
      <Facts layout="columns" facts={facts} />
      {allActions.length > 0 && (
        <ActionList
          label={t('{{name}} group', { name: group.name })}
          actions={closingAfter(allActions, onClose)}
        />
      )}
    </Sheet>
  );
}
