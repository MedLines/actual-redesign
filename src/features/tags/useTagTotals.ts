import { useMemo } from 'react';

import {
  splitTextByTags,
  type Tag,
  type Transaction,
  useTags,
  useTransactions,
} from '@/data';
import {
  addUp,
  fullBarAmount,
  type MoneyTotals,
  shareOfBar,
} from '@/features/shared';
import { groupBy } from '@/lib/collections';

export type TagWithTotals = Tag &
  MoneyTotals & {
    transactions: Transaction[];
    /** How long its bar is beside the others, from 0 to 1. */
    share: number;
  };

function tagsOf({ notes }: Transaction): Set<string> {
  const parts = splitTextByTags(notes ?? '');
  return new Set(
    parts.filter(({ type }) => type === 'tag').map(({ text }) => text),
  );
}

/** The parts of a split count by themselves, unless the whole has the tag. */
function usesOf(transaction: Transaction) {
  const own = tagsOf(transaction);
  const ofParts = transaction.subtransactions.flatMap(part =>
    [...tagsOf(part)]
      .filter(tag => !own.has(tag))
      .map(tag => ({ tag, transaction: part })),
  );
  return [...[...own].map(tag => ({ tag, transaction })), ...ofParts];
}

function withTotals(
  tags: readonly Tag[],
  transactions: readonly Transaction[],
): TagWithTotals[] {
  const usesByTag = groupBy(transactions.flatMap(usesOf), ({ tag }) => tag);
  const rows = tags.map(tag => {
    const uses = usesByTag.get(tag.tag) ?? [];
    const tagged = uses.map(({ transaction }) => transaction);
    return { ...tag, ...addUp(tagged), transactions: tagged };
  });
  const full = fullBarAmount(rows.map(({ total }) => total));
  return rows
    .map(row => ({ ...row, share: shareOfBar(row.total, full) }))
    .sort(
      (a, b) =>
        Math.abs(b.total) - Math.abs(a.total) || a.tag.localeCompare(b.tag),
    );
}

/** Every tag with what its transactions add up to, the biggest first. */
export function useTagTotals() {
  const tags = useTags();
  const transactions = useTransactions();
  const data = useMemo(
    () =>
      tags.data && transactions.data
        ? withTotals(tags.data, transactions.data.transactions)
        : undefined,
    [tags.data, transactions.data],
  );
  return {
    data,
    isError: tags.isError || transactions.isError,
    refetch: () => {
      void tags.refetch();
      void transactions.refetch();
    },
  };
}
