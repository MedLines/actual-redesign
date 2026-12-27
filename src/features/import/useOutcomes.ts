import { useEffect, useState } from 'react';

import type { ReadLines } from './readLines';

import { type ImportOutcome, useTransactionActions } from '@/data';

type OutcomesOptions = {
  /** `null` for an account that does not exist yet. */
  accountId: string | null;
  read: ReadLines | null;
  defaultCleared: boolean;
  reimportDeleted: boolean;
};

export type Preview = Pick<ReadLines, 'candidates' | 'rows'> & {
  outcomes: readonly ImportOutcome[];
};

/** In an empty account everything is new. */
const allNew = ({ candidates }: ReadLines): ImportOutcome[] =>
  candidates.map(candidate => ({
    status: 'new',
    transaction: {
      date: candidate.date,
      amount: candidate.amount,
      payee: null,
      payee_name: candidate.payee_name ?? null,
      category: candidate.category ?? null,
      notes: candidate.notes ?? null,
      cleared: true,
    },
  }));

/**
 * Tries the import without changing anything, to see what each line would do.
 * The last preview stays until the next one is there.
 */
export function useOutcomes({
  accountId,
  read,
  defaultCleared,
  reimportDeleted,
}: OutcomesOptions): { preview: Preview | null; error: unknown } {
  const { importTransactions } = useTransactionActions();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    if (!read) return;
    let isLatest = true;
    const tryImport = async () => {
      if (accountId === null) return allNew(read);
      const { outcomes } = await importTransactions(
        accountId,
        read.candidates,
        { dryRun: true, defaultCleared, reimportDeleted },
      );
      return outcomes;
    };
    tryImport().then(
      outcomes => {
        if (!isLatest) return;
        setPreview({ candidates: read.candidates, rows: read.rows, outcomes });
      },
      (reason: unknown) => {
        if (isLatest) setError(reason);
      },
    );
    return () => {
      isLatest = false;
    };
  }, [accountId, read, defaultCleared, reimportDeleted, importTransactions]);
  return { preview, error };
}
