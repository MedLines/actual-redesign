import { useTranslation } from 'react-i18next';

import { budgetDialogs } from '../shared/budgetDialogs';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';
import { useCategoryCommands } from '../shared/useCategoryCommands';

import type { ActionGroups } from './actionTypes';
import { useFillActions } from './useFillActions';
import { useNoteAction } from './useNoteAction';

import { type CategoryGroupMonth, useIsReadOnly } from '@/data';
import { useDialog } from '@/navigation';

/** Everything that can be done with a group. Income has less, and a budget to look at nothing. */
export function useGroupActions(
  group: CategoryGroupMonth,
  month: string,
): ActionGroups {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const addCategory = useDialog(budgetDialogs.addCategory);
  const rename = useDialog(budgetDialogs.rename);
  const remove = useDialog(budgetDialogs.remove);
  const { toggleGroup, sort } = useCategoryCommands();
  const { fillGroup } = useBudgetAmounts(month);
  const note = useNoteAction(group.id);
  const fill = useFillActions(action => void fillGroup(group, action));

  const add = {
    id: 'add',
    label: t('Add category'),
    opensDialog: true,
    onPress: () => addCategory.open(group.id),
  };
  const renameGroup = {
    id: 'rename',
    label: t('Rename'),
    opensDialog: true,
    onPress: () => rename.open(group.id),
  };
  const sorting = [
    {
      id: 'sort-ascending',
      label: t('Sort A to Z'),
      onPress: () => void sort(group, 'ascending'),
    },
    {
      id: 'sort-descending',
      label: t('Sort Z to A'),
      onPress: () => void sort(group, 'descending'),
    },
  ];
  if (isReadOnly) return [];
  if (group.is_income) return [[add, renameGroup, note], sorting];

  return [
    [
      add,
      renameGroup,
      note,
      {
        id: 'visibility',
        label: group.hidden ? t('Show') : t('Hide'),
        onPress: () => void toggleGroup(group),
      },
    ],
    fill,
    sorting,
    [
      {
        id: 'delete',
        label: t('Delete'),
        tone: 'danger',
        opensDialog: true,
        onPress: () => remove.open(group.id),
      },
    ],
  ];
}
