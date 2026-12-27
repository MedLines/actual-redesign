import { useTranslation } from 'react-i18next';

import type { CategoryMonth } from '../shared/budgetMonth';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import { type BudgetAction, useBudgetSuggestions, useNote } from '@/data';
import { MenuDivider, MenuItem, useFormat } from '@/design-system';
import { formatMonth, previousMonth } from '@/lib/months';
import { useDialog } from '@/navigation';

/** Each choice with the amount it gives. */
export function FillMenuItems({
  category,
  month,
}: {
  category: CategoryMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { data: suggestions } = useBudgetSuggestions(month, category.id);
  const { data: note } = useNote(category.id);
  const { fill } = useBudgetAmounts(month);
  const noteDialog = useDialog('note');

  const choices: { action: BudgetAction; label: string; amount?: number }[] = [
    {
      action: 'set-3-month-average',
      label: t('3 month average'),
      amount: suggestions?.average3,
    },
    {
      action: 'set-6-month-average',
      label: t('6 month average'),
      amount: suggestions?.average6,
    },
    {
      action: 'set-12-month-average',
      label: t('Yearly average'),
      amount: suggestions?.average12,
    },
  ];
  const lastMonth = suggestions?.lastMonth ?? null;
  if (lastMonth !== null) {
    choices.unshift({
      action: 'copy-last-month',
      label: t("{{month}}'s budget", {
        month: formatMonth(previousMonth(month), 'MMMM'),
      }),
      amount: lastMonth,
    });
  }

  return (
    <>
      {choices.map(({ action, label, amount }) => (
        <MenuItem
          key={action}
          detail={amount === undefined ? undefined : formatAmount(amount)}
          onPress={() => void fill(category, action)}
        >
          {label}
        </MenuItem>
      ))}
      <MenuDivider />
      <MenuItem onPress={() => noteDialog.open(`${category.id}-${month}`)}>
        {note ? t('Edit note') : t('Add a note')}
      </MenuItem>
    </>
  );
}
