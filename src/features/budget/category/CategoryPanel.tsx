import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type CategoryMonth,
  findCategory,
  hasPlan,
  isOverspent,
} from '../shared/budgetMonth';
import { useOpenCategory } from '../shared/useOpenCategory';

import { CategoryActions } from './CategoryActions';
import { ExpenseDetails } from './ExpenseDetails';
import { IncomeDetails } from './IncomeDetails';

import type { BudgetMonth } from '@/data';
import { CategoryIcon, SidePanel } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

/** Everything about one category in the month. A phone shows it as a sheet. */
export function CategoryPanel({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const { categoryId, close } = useOpenCategory();
  const pictureOf = useCategoryPicture();
  const open =
    categoryId === null ? undefined : findCategory(budget, categoryId);
  const category = useLast(open);
  const { month } = budget;

  const isGone = categoryId !== null && open === undefined;
  useEffect(() => {
    if (isGone) close();
  }, [close, isGone]);

  if (!category) return null;
  const isPlanned = hasPlan(budget);
  const isRed = !category.is_income && isOverspent(category, isPlanned);
  const { hue, icon } = pictureOf(category.id);
  return (
    <SidePanel
      title={category.name}
      isOpen={open !== undefined}
      onOpenChange={close}
      picture={
        <CategoryIcon
          hue={isRed ? 'red' : hue}
          icon={icon}
          name={category.name}
          size={32}
        />
      }
      headerActions={
        <CategoryActions
          category={category}
          label={t('{{name}} category', { name: category.name })}
        />
      }
    >
      {category.is_income ? (
        <IncomeDetails
          key={category.id}
          category={category}
          month={month}
          type={budget.type}
        />
      ) : (
        <ExpenseDetails
          isPlanned={isPlanned}
          key={category.id}
          category={category}
          month={month}
          type={budget.type}
        />
      )}
    </SidePanel>
  );
}

/** Keeps what was open in the panel while it slides away. */
function useLast(category: CategoryMonth | undefined) {
  const [last, setLast] = useState(category);
  useEffect(() => {
    if (category) setLast(category);
  }, [category]);
  return category ?? last;
}
