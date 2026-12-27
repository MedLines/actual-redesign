import { budgetDialogs } from '../shared/budgetDialogs';
import { findCategory } from '../shared/budgetMonth';
import { fromItemId } from '../shared/categoryMonth';

import { CategoryTransactions } from './CategoryTransactions';

import { useBudgetMonth } from '@/data';
import { useFormDialog } from '@/navigation';

/** Opens the transactions of the category in the address. */
export function CategoryTransactionsDialog() {
  const { isOpen, itemId, close } = useFormDialog(budgetDialogs.transactions);
  const place = fromItemId(itemId);
  const { data: budget } = useBudgetMonth(place?.month ?? '');
  const category = place && budget && findCategory(budget, place.categoryId);
  if (!place || !category) return null;
  return (
    <CategoryTransactions
      category={category}
      place={place}
      isOpen={isOpen}
      onClose={close}
    />
  );
}
