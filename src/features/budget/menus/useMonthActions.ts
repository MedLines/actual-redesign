import { useTranslation } from 'react-i18next';

import { useBudgetAmounts } from '../shared/useBudgetAmounts';
import { useFolding } from '../shared/useFolding';
import { useHold } from '../shared/useHold';

import type { BudgetActionItem } from './actionTypes';
import { useNoteAction } from './useNoteAction';

import { useBudgetMonth, useCategoryGroups, useIsReadOnly } from '@/data';
import type { ActionListItem } from '@/design-system';

const NOTHING_HELD = { forNextMonth: 0, heldAutomatically: 0 };

/** Everything that can be done with a whole month. In a budget to look at that is only how it shows. */
export function useMonthActions(month: string): {
  note: BudgetActionItem[];
  fill: ActionListItem[];
  view: ActionListItem[];
} {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: groups = [] } = useCategoryGroups();
  const { fillMonth } = useBudgetAmounts(month);
  const { showsHidden, toggleHidden, setFolded } = useFolding();
  const note = useNoteAction(`budget-${month}`);
  const { data: budget } = useBudgetMonth(month);
  const { forNextMonth, heldAutomatically } =
    budget?.type === 'envelope' ? budget : NOTHING_HELD;
  const { reset } = useHold({ month, forNextMonth, heldAutomatically });

  return {
    note: isReadOnly ? [] : [note],
    fill: isReadOnly
      ? []
      : [
          {
            id: 'copy',
            label: t("Copy last month's budgets"),
            onPress: () => void fillMonth('copy-last-month'),
          },
          {
            id: 'zero',
            label: t('Set budgets to zero'),
            onPress: () => void fillMonth('set-zero'),
          },
          {
            id: 'average-3',
            label: t('Set budgets to 3 month average'),
            onPress: () => void fillMonth('set-3-month-average'),
          },
          {
            id: 'average-6',
            label: t('Set budgets to 6 month average'),
            onPress: () => void fillMonth('set-6-month-average'),
          },
          {
            id: 'average-12',
            label: t('Set budgets to 12 month average'),
            onPress: () => void fillMonth('set-12-month-average'),
          },
          ...(forNextMonth > heldAutomatically
            ? [
                {
                  id: 'reset-hold',
                  label: t('Stop holding money for next month'),
                  onPress: () => void reset(),
                },
              ]
            : []),
        ],
    view: [
      {
        id: 'expand',
        label: t('Expand all'),
        onPress: () => setFolded([]),
      },
      {
        id: 'collapse',
        label: t('Collapse all'),
        onPress: () => setFolded(groups.map(({ id }) => id)),
      },
      {
        id: 'hidden',
        label: showsHidden
          ? t('Hide hidden categories')
          : t('Show hidden categories'),
        onPress: toggleHidden,
      },
    ],
  };
}
