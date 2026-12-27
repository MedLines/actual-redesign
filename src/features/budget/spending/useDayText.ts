import { useTranslation } from 'react-i18next';

import type { SpendingDay } from './spendingDays';

import { useDates, usePayees } from '@/data';
import { useFormat } from '@/design-system';

/** What a day of the chart was made of, in one line. */
export function useDayText(today: string): (day: SpendingDay) => string {
  const { t } = useTranslation();
  const { format } = useDates();
  const { formatAmount } = useFormat();
  const { data: payees = [] } = usePayees();

  return ({ day, spent, due, payeeId, paymentCount }) => {
    const payee =
      payees.find(({ id }) => id === payeeId)?.name ?? t('no payee');
    const words = () => {
      if (spent === 0 && due > 0) {
        return [t('{{amount}} due', { amount: formatAmount(due) }), payee];
      }
      if (spent === 0)
        return [day <= today ? t('Nothing spent') : t('To come')];
      const amount =
        spent < 0
          ? t('{{amount}} back', { amount: formatAmount(-spent) })
          : formatAmount(spent);
      if (paymentCount === 1) return [amount, payee];
      return [
        amount,
        t('{{count}} payments, most at {{payee}}', {
          count: paymentCount,
          payee,
        }),
      ];
    };
    return [format(day, 'MMM d'), ...words()].join('   ');
  };
}
