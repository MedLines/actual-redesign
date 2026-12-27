import type { CategoryMonthRef } from './categoryMonth';

import { useDates } from '@/data';
import { useAddTransaction } from '@/features/transactions';
import { monthEnd, monthOf, monthStart } from '@/lib/months';

/** Starts a transaction in a category, on a day in the month that shows. */
export function useAddInMonth(): (ref: CategoryMonthRef) => void {
  const { today } = useDates();
  const addTransaction = useAddTransaction();
  return ({ month, categoryId }) => {
    const dayIn = () => {
      if (month === monthOf(today)) return today;
      return month < today ? monthEnd(month) : monthStart(month);
    };
    addTransaction({ categoryId, date: dayIn() });
  };
}
