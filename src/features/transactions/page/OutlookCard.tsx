import { useTranslation } from 'react-i18next';

import { LoadingLines } from '../shared/LoadingLines';
import { useTransactionNames } from '../shared/useTransactionNames';

import type { AccountView } from './accountView';
import { BalanceChart } from './BalanceChart';
import { type DailyBalance, useDailyBalances } from './useDailyBalances';

import { useDates } from '@/data';
import { AmountSummary, Card, Stack } from '@/design-system';
import { useDayText } from '@/features/shared';

/** Whether the money lasts for the next two weeks. */
export function OutlookCard({ view }: { view: AccountView }) {
  const { t } = useTranslation();
  const { today } = useDates();
  const dayText = useDayText();
  const { payeeOf } = useTransactionNames();
  const days = useDailyBalances(view, { before: 30, after: 14 });
  const now = days.find(({ date }) => date === today);
  if (!now) {
    return (
      <Card>
        <LoadingLines />
      </Card>
    );
  }

  const lowest = days
    .filter(({ isExpected }) => isExpected)
    .reduce((low, day) => (day.balance < low.balance ? day : low), now);
  const isOwed = now.balance < 0;

  const reason = ({ date, balance, payments }: DailyBalance) => {
    if (balance === now.balance)
      return t("It does not go below today's balance");
    const day = dayText(date);
    const payee =
      payments.length > 1
        ? t('{{count}} payments', { count: payments.length })
        : payments[0] && (payeeOf(payments[0].payee)?.name ?? t('a payment'));
    if (balance < 0) {
      return payee
        ? t('Runs out on {{day}}, after {{payee}}', { day, payee })
        : t('Runs out on {{day}}', { day });
    }
    return payee
      ? t('On {{day}}, after {{payee}}', { day, payee })
      : t('On {{day}}', { day });
  };
  return (
    <Card>
      <Stack gap={12}>
        {isOwed ? (
          <AmountSummary
            title={t('Balance each day')}
            value={now.balance}
            detail={t('You owe this today')}
          />
        ) : (
          <AmountSummary
            title={t('Lowest in the next two weeks')}
            value={lowest.balance}
            tone="negative"
            detail={reason(lowest)}
          />
        )}
        <BalanceChart days={days} />
      </Stack>
    </Card>
  );
}
