import { useTranslation } from 'react-i18next';

import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import type { ExpenseCategoryMonth } from '@/data';
import { Checkbox } from '@/design-system';

/** Keeps a negative balance in the category from this month on. */
export function RolloverCheckbox({
  category,
  month,
}: {
  category: ExpenseCategoryMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const { setCarryover } = useBudgetAmounts(month);
  return (
    <Checkbox
      isSelected={category.carryover}
      onChange={isOn => void setCarryover(category, isOn)}
    >
      {t('Roll overspending over to next month')}
    </Checkbox>
  );
}
