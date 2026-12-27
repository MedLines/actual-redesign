import type { PayeeWithTotals } from './usePayeeTotals';

/** Shorter names begin too many others by chance. */
const SHORTEST_NAME = 4;

export type SimilarPayees = {
  /** Its name goes on after the name of `target`. */
  payee: PayeeWithTotals;
  target: PayeeWithTotals;
};

/**
 * Two names that look like one shop: banks often write a number or a town
 * behind the name, as in `LIDL SAGT DANKT 4471`.
 */
export function findSimilarPayees(
  payees: readonly PayeeWithTotals[],
  keptApart: readonly string[],
): SimilarPayees | null {
  const used = payees
    .filter(({ count }) => count > 0)
    .map(payee => ({ payee, name: payee.name.toLowerCase() }));
  for (const { payee, name } of used) {
    if (keptApart.includes(payee.id)) continue;
    const match = used.find(
      ({ name: start }) =>
        start.length >= SHORTEST_NAME &&
        start.length < name.length &&
        name.startsWith(start),
    );
    if (match) return { payee, target: match.payee };
  }
  return null;
}
