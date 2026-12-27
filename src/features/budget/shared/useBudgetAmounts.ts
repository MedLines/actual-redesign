import { useTranslation } from 'react-i18next';

import type { CategoryMonth } from './budgetMonth';
import { useWrite } from './useWrite';

import { type BudgetAction, useBudgetActions } from '@/data';
import { useFormat } from '@/design-system';
import { formatMonth } from '@/lib/months';

/** Sets what categories get in a month. */
export function useBudgetAmounts(month: string) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { setBudgetAmount, setBudgetCarryover, applyBudgetAction } =
    useBudgetActions();
  const write = useWrite();

  const monthTexts = (): Record<BudgetAction, string> => ({
    'copy-last-month': t("Last month's budgets are copied"),
    'set-zero': t('Budgets are set to zero'),
    'set-3-month-average': t('Budgets are set to the 3 month average'),
    'set-6-month-average': t('Budgets are set to the 6 month average'),
    'set-12-month-average': t('Budgets are set to the 12 month average'),
    'copy-until-year-end': t('Budgets are copied until the end of the year'),
  });

  return {
    setAmount: async (
      { id, name, budgeted }: CategoryMonth,
      amount: number,
    ) => {
      if (amount === budgeted) return;
      await write(
        () => setBudgetAmount(month, id, amount),
        t('{{name}} now has {{amount}} in {{month}}', {
          name,
          amount: formatAmount(amount),
          month: formatMonth(month, 'MMMM'),
        }),
      );
    },

    setCarryover: ({ id }: CategoryMonth, isOn: boolean) =>
      write(
        () => setBudgetCarryover(month, id, isOn),
        isOn
          ? t('Overspending rolls over')
          : t('Overspending comes out of next month'),
      ),

    setAutoHold: ({ id, name }: CategoryMonth, isOn: boolean) =>
      write(
        () => setBudgetCarryover(month, id, isOn),
        isOn
          ? t('{{name}} is held for next month', { name })
          : t('{{name}} counts in its own month', { name }),
      ),

    /** For one category. The new amount shows in its row. */
    fill: ({ id, name }: CategoryMonth, action: BudgetAction) =>
      write(
        () => applyBudgetAction(month, action, [id]),
        t('The budget of {{name}} is set', { name }),
      ),

    fillGroup: (
      group: { name: string; categories: readonly CategoryMonth[] },
      action: BudgetAction,
    ) =>
      write(
        () =>
          applyBudgetAction(
            month,
            action,
            group.categories
              .filter(({ hidden }) => !hidden)
              .map(({ id }) => id),
          ),
        t('The budgets of {{name}} are set', { name: group.name }),
      ),

    fillMonth: (action: BudgetAction) =>
      write(() => applyBudgetAction(month, action), monthTexts()[action]),
  };
}
