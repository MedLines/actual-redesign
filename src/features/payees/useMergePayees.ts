import type { PayeeWithTotals } from './usePayeeTotals';

import { useBatch, usePayeeActions } from '@/data';

/** The names the bank sent. One typed by hand is known by its own name. */
function importedNames(payees: readonly PayeeWithTotals[]): string[] {
  const names = payees.flatMap(({ name, transactions }) => {
    const sent = transactions.flatMap(({ imported_payee }) =>
      imported_payee ? [imported_payee] : [],
    );
    return sent.length > 0 ? sent : [name];
  });
  return [...new Set(names)];
}

/** Makes several payees one, and if asked also for transactions still to come. */
export function useMergePayees() {
  const { mergePayees, learnPayeeNames, updatePayee } = usePayeeActions();
  const { batchBudgetUpdates } = useBatch();
  return (
    target: PayeeWithTotals,
    others: readonly PayeeWithTotals[],
    learnsNames: boolean,
  ) =>
    batchBudgetUpdates(async () => {
      await mergePayees(
        target.id,
        others.map(({ id }) => id),
      );
      if (!target.favorite && others.some(({ favorite }) => favorite)) {
        await updatePayee(target.id, { favorite: true });
      }
      if (learnsNames) await learnPayeeNames(importedNames(others), target.id);
    });
}
