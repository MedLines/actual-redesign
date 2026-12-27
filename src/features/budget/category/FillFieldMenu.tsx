import { useTranslation } from 'react-i18next';

import type { CategoryMonth } from '../shared/budgetMonth';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import type { BudgetAction, BudgetType } from '@/data';
import { IconButton, Menu, MenuItem } from '@/design-system';

type FillFieldMenuProps = {
  category: CategoryMonth;
  month: string;
  type: BudgetType;
};

/** Other ways to set the budget of a category. */
export function FillFieldMenu({ category, month, type }: FillFieldMenuProps) {
  const { t } = useTranslation();
  const { fill } = useBudgetAmounts(month);
  const label = t('Set the budget of {{name}}', { name: category.name });
  const choices: [BudgetAction, string][] = [
    ['copy-last-month', t("Copy last month's budget")],
    ['set-3-month-average', t('Set to 3 month average')],
    ['set-6-month-average', t('Set to 6 month average')],
    ['set-12-month-average', t('Set to yearly average')],
  ];
  if (type === 'tracking') {
    choices.push(['copy-until-year-end', t('Copy until year end')]);
  }
  return (
    <Menu
      label={label}
      align="end"
      trigger={<IconButton icon="more" label={label} size="field" />}
    >
      {choices.map(([action, text]) => (
        <MenuItem key={action} onPress={() => void fill(category, action)}>
          {text}
        </MenuItem>
      ))}
    </Menu>
  );
}
