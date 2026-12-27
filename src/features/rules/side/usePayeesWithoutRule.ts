import { type PayeeWithTotals, usePayeeTotals } from '@/features/payees';

/** Payees that come back and still have to be sorted by hand, the busiest first. */
export function usePayeesWithoutRule(
  payeeIds: ReadonlySet<string> | undefined,
): PayeeWithTotals[] {
  const { data: payees = [] } = usePayeeTotals();
  return payees
    .filter(({ id }) => payeeIds?.has(id))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
