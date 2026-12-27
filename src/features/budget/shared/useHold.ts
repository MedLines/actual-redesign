import { useTranslation } from 'react-i18next';

import { useWrite } from './useWrite';

import { type EnvelopeBudgetMonth, useBudgetActions } from '@/data';
import { useFormat } from '@/design-system';

/** Keeps money of this month for the next one. */
export function useHold({
  month,
  forNextMonth,
  heldAutomatically,
}: Pick<EnvelopeBudgetMonth, 'month' | 'forNextMonth' | 'heldAutomatically'>) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { holdBudgetForNextMonth, resetBudgetHold } = useBudgetActions();
  const write = useWrite();
  const heldText = (amount: number) =>
    amount === 0
      ? t('Nothing is held for next month any more')
      : t('{{amount}} is held for next month', {
          amount: formatAmount(amount),
        });

  /** Income categories that hold what they receive keep doing so. */
  const reset = () =>
    write(() => resetBudgetHold(month), heldText(heldAutomatically));

  return {
    hold: (amount: number) =>
      write(
        () => holdBudgetForNextMonth(month, amount),
        heldText(forNextMonth + amount),
      ),

    /** Makes the held amount exactly this. */
    setHeld: async (total: number) => {
      if (total === forNextMonth) return;
      if (total <= heldAutomatically) {
        if (forNextMonth > heldAutomatically) await reset();
        return;
      }
      await write(
        () => holdBudgetForNextMonth(month, total - forNextMonth),
        heldText(total),
      );
    },

    reset,
  };
}
