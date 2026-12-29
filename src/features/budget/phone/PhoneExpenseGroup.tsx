import { useTranslation } from 'react-i18next';

import { isOverspent, shareLeft, shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';
import { useOpenCategory } from '../shared/useOpenCategory';
import { useShortAmount } from '../spending/useShortAmount';

import { GroupCard } from './GroupCard';
import { NameWithNote } from './NameWithNote';

import type { ExpenseCategoryMonth, ExpenseGroupMonth } from '@/data';
import { CategoryBar, CategoryIcon, ListItem, Text } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type PhoneExpenseGroupProps = {
  group: ExpenseGroupMonth;
  month: string;
  isPlanned: boolean;
  /** With a part of its categories, which then always show. */
  isInView: boolean;
};

/** A group as a card, with what is left in each category. */
export function PhoneExpenseGroup({
  group,
  month,
  isPlanned,
  isInView,
}: PhoneExpenseGroupProps) {
  const { t } = useTranslation();
  const short = useShortAmount();
  const pictureOf = useCategoryPicture();
  const { open } = useOpenCategory();
  const { showsHidden } = useFolding();

  const stateText = (category: ExpenseCategoryMonth) => {
    if (isOverspent(category, isPlanned)) return t('over');
    return category.goal
      ? t('of {{amount}}', { amount: short(category.goal.amount) })
      : null;
  };
  const state = (category: ExpenseCategoryMonth) => {
    const words = stateText(category);
    return words === null ? undefined : (
      <Text size="small" tone="dim" weight="medium">
        {words}
      </Text>
    );
  };

  return (
    <GroupCard
      group={group}
      amount={group.balance}
      amountLabel={t('Balance')}
      isInView={isInView}
    >
      {shown(group.categories, showsHidden).map(category => {
        const { hue, icon } = pictureOf(category.id);
        return (
          <ListItem
            key={category.id}
            picture={
              <CategoryIcon
                hue={isOverspent(category, isPlanned) ? 'red' : hue}
                icon={icon}
                name={category.name}
                size={30}
              />
            }
            name={
              <NameWithNote
                name={category.name}
                noteId={`${category.id}-${month}`}
              />
            }
            detail={t('{{budgeted}} budgeted, {{spent}} spent', {
              budgeted: short(category.budgeted),
              spent: short(0 - category.spent),
            })}
            amount={category.balance}
            amountPlace={`${month}/${category.id}`}
            amountTone={
              category.balance < 0 && !isPlanned ? 'plain' : 'balance'
            }
            fraction="hide"
            state={state(category)}
            bar={
              <CategoryBar hue={hue} share={shareLeft(category, isPlanned)} />
            }
            isDense
            isDimmed={category.hidden || group.hidden}
            onPress={() => open(category.id)}
          />
        );
      })}
    </GroupCard>
  );
}
