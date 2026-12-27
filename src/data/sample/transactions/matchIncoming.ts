import type { RuleDraft } from '../../rules/applyActions';
import type { ImportCandidate } from '../../types';
import type { StoredTransaction } from '../document';

import { addDays, daysBetween } from '@/lib/dates';

const DAYS_AROUND = 7;

export type Incoming = {
  candidate: ImportCandidate;
  draft: RuleDraft;
  match: StoredTransaction | null;
  wasDeleted: boolean;
  /** The same amount within a week, nearest first. */
  similar: StoredTransaction[];
};

export function findSimilar(
  draft: RuleDraft,
  importedId: string | null,
  transactions: readonly StoredTransaction[],
  strictIdChecking: boolean,
): StoredTransaction[] {
  const earliest = addDays(draft.date, -DAYS_AROUND);
  const latest = addDays(draft.date, DAYS_AROUND);
  const distance = ({ date }: StoredTransaction) =>
    Math.abs(daysBetween(draft.date, date));
  return transactions
    .filter(
      transaction =>
        transaction.amount === draft.amount &&
        transaction.date >= earliest &&
        transaction.date <= latest &&
        (!strictIdChecking || !importedId || !transaction.imported_id),
    )
    .sort(
      (a, b) =>
        distance(a) - distance(b) ||
        Number(a.imported_id !== null) - Number(b.imported_id !== null),
    );
}

/**
 * Pairs what comes in with what is there: first by the bank's id, then by payee,
 * then by date alone. Each pass goes over everything before the next one, so a
 * weak match never takes what is a strong match for another. Follows
 * matchTransactions in Actual's packages/loot-core/src/server/accounts/sync.ts.
 */
export function pairUp(incoming: Incoming[]): void {
  const taken = new Set(incoming.map(({ match }) => match?.id));
  const splitIds = new Set(
    incoming.map(({ match }) => (match?.is_parent ? match.id : undefined)),
  );
  const pass = (
    accepts: (item: Incoming, row: StoredTransaction) => boolean,
  ) => {
    for (const item of incoming) {
      if (item.match || item.wasDeleted) continue;
      const match = item.similar.find(
        row =>
          !taken.has(row.id) &&
          !(row.parent_id && splitIds.has(row.parent_id)) &&
          accepts(item, row),
      );
      if (!match) continue;
      taken.add(match.id);
      item.match = match;
    }
  };
  pass(({ draft }, row) => draft.payee === row.payee);
  pass(() => true);
}
