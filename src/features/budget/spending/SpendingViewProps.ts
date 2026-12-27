import type { MonthSpending } from './useMonthSpending';

import type { BudgetMonth } from '@/data';

export type SpendingViewProps = {
  spending: MonthSpending;
  budget: BudgetMonth;
};
