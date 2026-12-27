import { useTranslation } from 'react-i18next';

import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import { type ExpenseCategoryMonth, useIsReadOnly } from '@/data';
import { Checkbox, Text } from '@/design-system';

/** Keeps a negative balance in the category from this month on. */
export function RolloverCheckbox({
  category,
  month,
}: {
  category: ExpenseCategoryMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { setCarryover } = useBudgetAmounts(month);
  if (isReadOnly) {
    return category.carryover ? (
      <Text tone="mid">{t('Overspending rolls over to next month')}</Text>
    ) : null;
  }
  return (
    <Checkbox
      isSelected={category.carryover}
      onChange={isOn => void setCarryover(category, isOn)}
    >
      {t('Roll overspending over to next month')}
    </Checkbox>
  );
}
