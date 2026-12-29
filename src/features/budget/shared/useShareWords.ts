import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { fundsOf, shareLeft, type Funds } from './budgetMonth';

import { useFormat } from '@/design-system';

/** The numbers behind a bar: how much is left, and of what. */
export function useShareWords(): (funds: Funds, isPlanned: boolean) => string {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  return useCallback(
    (funds, isPlanned) => {
      const format = (cents: number) =>
        formatAmount(cents, { fraction: 'hide' });
      const { balance, spent, goal } = funds;
      const whole = fundsOf(funds);
      if (balance < 0 && isPlanned) {
        return t('{{amount}} over, {{spent}} spent', {
          amount: format(0 - balance),
          spent: format(0 - spent),
        });
      }
      if (balance < 0 || whole <= 0) return t('Nothing is budgeted yet');
      const values = {
        percent: Math.round(shareLeft(funds, isPlanned) * 100),
        amount: format(balance),
        whole: format(whole),
      };
      return goal
        ? t('{{percent}}% saved, {{amount}} of {{whole}}', values)
        : t('{{percent}}% left, {{amount}} of {{whole}}', values);
    },
    [t, formatAmount],
  );
}
