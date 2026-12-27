import { type Account, type ExpectedPayment, useAccounts } from '@/data';
import { groupBy } from '@/lib/collections';

/** The account most of these payments come from, or the first one that is open. */
export function useMostUsedAccount(
  payments: readonly ExpectedPayment[],
): Account | undefined {
  const { data: accounts = [] } = useAccounts();
  const [mostUsed] = [...groupBy(payments, ({ account }) => account)]
    .filter(([account]) => account !== null)
    .sort(([, a], [, b]) => b.length - a.length);
  return (
    accounts.find(({ id }) => id === mostUsed?.[0]) ??
    accounts.find(({ closed, offbudget }) => !closed && !offbudget)
  );
}
