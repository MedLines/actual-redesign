import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { fundsOf, shareLeft, type Funds } from './budgetMonth';

import { useFormat } from '@/design-system';

/** The numbers behind a bar: how much is left, and of what. */
export function useShareWords(): (
  funds: Funds & { budgeted: number },
  isPlanned: boolean,
) => string {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  return useCallback(
    (funds, isPlanned) => {
      const format = (cents: number) =>
        formatAmount(cents, { fraction: 'hide' });
      const { balance, budgeted, spent, goal } = funds;
      const whole = fundsOf(funds);
      if (balance < 0 && isPlanned) {
        return t('{{amount}} over, {{spent}} spent', {
          amount: format(0 - balance),
          spent: format(0 - spent),
        });
      }
      const isEmpty = budgeted === 0 && balance === 0 && spent === 0;
      if (balance < 0 || isEmpty) return t('Nothing is budgeted yet');
      // A budget that only made up for last month, or money that came back.
      if (whole <= 0) return t('{{amount}} left', { amount: format(balance) });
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
