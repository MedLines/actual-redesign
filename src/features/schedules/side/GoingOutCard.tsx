import { useTranslation } from 'react-i18next';

import { isPayment, sumOfPayments } from '../list/scheduleRows';
import { useNearDayText } from '../shared/useNearDayText';

import { useMostUsedAccount } from './useMostUsedAccount';

import { type ExpectedPayment, useAccountBalances, useDates } from '@/data';
import { AmountSummary, Card, type Fact, Facts, Stack } from '@/design-system';

type GoingOutCardProps = {
  payments: readonly ExpectedPayment[];
  /** The last day that is counted. */
  until: string;
  /** Leaves out the facts, where there is no room for them. */
  isShort?: boolean;
};

function sumOfIncome(payments: readonly ExpectedPayment[]): number {
  return payments
    .filter(({ amount, transferAccount }) => amount > 0 && !transferAccount)
    .reduce((sum, { amount }) => sum + amount, 0);
}

/** Payments whose schedule is already in the list with an earlier date. */
function repeatedPayments(payments: readonly ExpectedPayment[]) {
  const seen = new Set<string>();
  return payments.filter(payment => {
    const isRepeated = seen.has(payment.schedule);
    seen.add(payment.schedule);
    return isRepeated && isPayment(payment);
  });
}

function lowestPoint(payments: readonly ExpectedPayment[]) {
  return payments.reduce<{ date: string; balance: number } | null>(
    (lowest, { date, balanceAfter }) =>
      balanceAfter !== null &&
      (lowest === null || balanceAfter < lowest.balance)
        ? { date, balance: balanceAfter }
        : lowest,
    null,
  );
}

/** What is still to be paid until the end of next month. */
export function GoingOutCard({
  payments,
  until,
  isShort = false,
}: GoingOutCardProps) {
  const { t } = useTranslation();
  const dayText = useNearDayText();
  const { today } = useDates();
  const { data: balances } = useAccountBalances();
  const account = useMostUsedAccount(payments);
  const balanceNow = account && balances?.get(account.id)?.balance;
  // Without payments it stays at what it is today.
  const lowest =
    lowestPoint(payments.filter(({ account: id }) => id === account?.id)) ??
    (balanceNow === undefined ? null : { date: today, balance: balanceNow });
  const income = sumOfIncome(payments);
  const repeated = sumOfPayments(repeatedPayments(payments));

  const facts: Fact[] = [
    { id: 'income', label: t('Coming in'), value: income },
  ];
  if (account && lowest) {
    facts.push({
      id: 'lowest',
      label: t('Lowest {{account}} gets, {{date}}', {
        account: account.name,
        date: lowest.date === today ? t('today') : dayText(lowest.date),
      }),
      value: lowest.balance,
    });
  }
  if (repeated > 0) {
    facts.push({
      id: 'repeated',
      label: t('Bills due a second time'),
      value: repeated,
    });
  }

  return (
    <Card>
      <Stack gap={12}>
        <AmountSummary
          title={t('Going out by {{date}}', { date: dayText(until) })}
          value={sumOfPayments(payments)}
        />
        {!isShort && <Facts facts={facts} fraction="hide" />}
      </Stack>
    </Card>
  );
}
