import { tagsInText } from '../tags/tagText';
import type { Tag } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';
import { transactionsRead } from './reads';

import { sumBy } from '@/lib/collections';

export type TagWithCount = Tag & { transactionCount: number };

export const tagsRead: SourceQuery<TagWithCount[]> = {
  key: ['tags'],
  kinds: ['tags', 'transactions'],
  read: async (source, reads) => {
    const tags = await source.getTags();
    const transactions = await reads.get(transactionsRead);
    const uses = transactions
      .flatMap(transaction => [transaction, ...transaction.subtransactions])
      .flatMap(({ notes }) => [...new Set(tagsInText(notes))]);
    const counts = sumBy(
      uses,
      tag => tag,
      () => 1,
    );
    return tags.map(tag => ({
      ...tag,
      transactionCount: counts.get(tag.tag) ?? 0,
    }));
  },
};

export function useTags() {
  return useSourceQuery(tagsRead);
}
