import type { EnvelopeBudgetMonth, ExpenseCategoryMonth } from '@/data';

export type MonthDialogProps = {
  budget: EnvelopeBudgetMonth;
  isOpen: boolean;
  onClose: () => void;
};

export type CategoryDialogProps = MonthDialogProps & {
  category: ExpenseCategoryMonth;
};
