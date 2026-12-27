import { useTranslation } from 'react-i18next';

import { shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';
import { useOpenCategory } from '../shared/useOpenCategory';
import { useShortAmount } from '../spending/useShortAmount';
import { hasBudgetedIncome } from '../table/budgetColumns';

import { GroupCard } from './GroupCard';
import { NameWithNote } from './NameWithNote';

import type { BudgetType, IncomeGroupMonth } from '@/data';
import { CategoryIcon, ListItem } from '@/design-system';

type PhoneIncomeGroupProps = {
  group: IncomeGroupMonth;
  month: string;
  type: BudgetType;
};

/** Everything that came in, by category. */
export function PhoneIncomeGroup({
  group,
  month,
  type,
}: PhoneIncomeGroupProps) {
  const { t } = useTranslation();
  const short = useShortAmount();
  const { open } = useOpenCategory();
  const { showsHidden } = useFolding();
  return (
    <GroupCard
      group={group}
      amount={group.received}
      amountLabel={t('Received')}
    >
      {shown(group.categories, showsHidden).map(category => (
        <ListItem
          key={category.id}
          picture={<CategoryIcon hue="gray" icon="arrow-down-left" size={30} />}
          name={
            <NameWithNote
              name={category.name}
              noteId={`${category.id}-${month}`}
            />
          }
          detail={
            hasBudgetedIncome(type)
              ? t('{{amount}} budgeted', { amount: short(category.budgeted) })
              : undefined
          }
          amount={category.received}
          amountTone="balance"
          fraction="hide"
          isDimmed={category.hidden}
          onPress={() => open(category.id)}
        />
      ))}
    </GroupCard>
  );
}
