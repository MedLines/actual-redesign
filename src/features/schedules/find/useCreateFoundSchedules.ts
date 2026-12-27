import {
  type DiscoveredSchedule,
  type Transaction,
  useBatch,
  usePending,
  useScheduleActions,
  useTransactionActions,
  useTransactions,
} from '@/data';

/** How far an amount may be off and still be about the same, as in rules. */
const TOLERANCE = 0.075;

function pays(schedule: DiscoveredSchedule, transaction: Transaction): boolean {
  const { payee, account, amount } = schedule;
  return (
    transaction.schedule === null &&
    transaction.payee === payee &&
    transaction.account === account &&
    Math.abs(transaction.amount - amount) <= Math.abs(amount) * TOLERANCE
  );
}

/** Adds the schedules and links the payments they were found in. */
export function useCreateFoundSchedules() {
  const { data } = useTransactions();
  const { createSchedule } = useScheduleActions();
  const { batchUpdateTransactions } = useTransactionActions();
  const { batchBudgetUpdates } = useBatch();

  return usePending((found: readonly DiscoveredSchedule[]) =>
    batchBudgetUpdates(async () => {
      for (const schedule of found) {
        const { payee, account, amount, date, conditions } = schedule;
        const isExact = conditions.some(
          ({ field, op }) => field === 'amount' && op === 'is',
        );
        const id = await createSchedule({
          payee,
          account,
          amount,
          amountOp: isExact ? 'is' : 'isapprox',
          date,
        });
        const updated = (data?.transactions ?? [])
          .filter(transaction => pays(schedule, transaction))
          .map(transaction => ({ id: transaction.id, schedule: id }));
        if (updated.length > 0) await batchUpdateTransactions({ updated });
      }
    }),
  );
}
