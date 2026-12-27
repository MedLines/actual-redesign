import { Fragment, type ReactNode } from 'react';

import { findCategory } from '../shared/budgetMonth';
import { fromItemId } from '../shared/categoryMonth';

import type { CategoryDialogProps } from './dialogProps';

import { useBudgetMonth } from '@/data';
import { useFormDialog } from '@/navigation';

type CategoryDialogHostProps = {
  name: string;
  children: (props: CategoryDialogProps) => ReactNode;
};

/** Reads the category a dialog is about, and starts its form afresh each time. */
export function CategoryDialogHost({
  name,
  children,
}: CategoryDialogHostProps) {
  const { key, isOpen, itemId, close } = useFormDialog(name);
  const ref = fromItemId(itemId);
  const { data: budget } = useBudgetMonth(ref?.month ?? '');
  if (!ref || budget?.month !== ref.month || budget.type !== 'envelope') {
    return null;
  }
  const category = findCategory(budget, ref.categoryId);
  if (!category || category.is_income) return null;
  return (
    <Fragment key={key}>
      {children({ budget, category, isOpen, onClose: close })}
    </Fragment>
  );
}
