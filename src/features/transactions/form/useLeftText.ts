import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useTransactionNames } from '../shared/useTransactionNames';

import { signed, type TransactionDraft } from './transactionDraft';

import { useBudgetMonth, useDates, useMoney } from '@/data';
import { monthOf } from '@/lib/months';

/** What the category of a new transaction has left this month, in words. `null` where there is none to tell. */
export function useLeftText(): (draft: TransactionDraft) => string | null {
  const { t } = useTranslation();
  const { format } = useMoney();
  const { categoryKind } = useTransactionNames();
  const month = monthOf(useDates().today);
  const { data: budget } = useBudgetMonth(month);

  return useCallback(
    draft => {
      // The draft keeps its category when it becomes a transfer, in case it changes back.
      const kind = categoryKind({
        account: draft.accountId ?? '',
        payee: draft.payeeId,
        is_parent: draft.parts.length > 0,
      });
      if (kind !== 'category' || monthOf(draft.date) !== month) return null;
      const category = budget?.categoryGroups
        .flatMap(group => (group.is_income ? [] : group.categories))
        .find(({ id }) => id === draft.categoryId);
      if (!budget || !category) return null;
      const { name } = category;
      const left =
        category.balance + signed(draft.amount ?? 0, draft.direction);
      if (left >= 0) {
        return t('{{name}} has {{left}} left', { name, left: format(left) });
      }
      // Before anything is planned, nothing can be over it.
      return budget.type === 'tracking' && budget.totalBudgeted === 0
        ? null
        : t('{{name}} is {{over}} over', { name, over: format(0 - left) });
    },
    [t, format, categoryKind, month, budget],
  );
}
