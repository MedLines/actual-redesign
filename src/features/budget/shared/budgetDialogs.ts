import { useNavigate } from 'react-router';

import { type CategoryMonthRef, toItemId } from './categoryMonth';
import { categoryPath } from './useOpenCategory';

import { useIsPhone } from '@/design-system';
import { useDialog } from '@/navigation';

/** The names of the dialogs of the budget in the address. */
export const budgetDialogs = {
  assign: 'assign-money',
  takeBack: 'take-back-money',
  cover: 'cover-overspending',
  transfer: 'transfer-money',
  overspent: 'overspent-categories',
  transactions: 'category-transactions',
  addGroup: 'add-category-group',
  addCategory: 'add-category',
  rename: 'rename-category',
  remove: 'delete-category',
  spending: 'spending',
  month: 'month-actions',
  group: 'group-actions',
  moveToGroup: 'move-to-group',
  reorder: 'reorder-categories',
} as const;

/** Opens the dialogs that are about one category in one month. */
export function useCategoryDialogs() {
  const cover = useDialog(budgetDialogs.cover);
  const transfer = useDialog(budgetDialogs.transfer);
  const transactions = useDialog(budgetDialogs.transactions);
  const isPhone = useIsPhone();
  const navigate = useNavigate();
  return {
    openCover: (ref: CategoryMonthRef) => cover.open(toItemId(ref)),
    openTransfer: (ref: CategoryMonthRef) => transfer.open(toItemId(ref)),
    /** A phone lists them in the sheet of the category. */
    openTransactions: (ref: CategoryMonthRef) => {
      if (isPhone) void navigate(categoryPath(ref.month, ref.categoryId));
      else transactions.open(toItemId(ref));
    },
  };
}
