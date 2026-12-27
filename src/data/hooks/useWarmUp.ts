import { useEffect } from 'react';

import { type QueryClient, useQueryClient } from '@tanstack/react-query';

import { accountBalancesRead, accountGroupsRead } from './accounts';
import {
  type BudgetSourceContextValue,
  useBudgetSource,
} from './BudgetSourceContext';
import { notesRead } from './notes';
import { payeeUsageRead } from './payees';
import { useDates } from './preferences';
import type { SourceQuery } from './ReadCache';
import {
  accountsRead,
  budgetMonthRead,
  budgetMonthsRead,
  categoryGroupsRead,
  filterContextRead,
  payeesRead,
  schedulesRead,
  transactionsRead,
} from './reads';
import { rulesRead } from './rules';
import { filtersRead } from './saved';
import { schedulesWithStatusRead } from './schedules';
import { tagsRead } from './tags';

import { monthOf } from '@/lib/months';

/** What the pages start with, the cheapest first. */
const firstQuestions = (today: string): SourceQuery<unknown>[] => [
  budgetMonthsRead,
  budgetMonthRead(monthOf(today)),
  accountsRead,
  accountGroupsRead,
  categoryGroupsRead,
  payeesRead,
  notesRead,
  filtersRead,
  tagsRead,
  rulesRead,
  schedulesRead,
  transactionsRead,
  accountBalancesRead,
  filterContextRead,
  schedulesWithStatusRead,
  payeeUsageRead,
];

const whenIdle = (work: () => void) =>
  window.requestIdleCallback
    ? window.requestIdleCallback(work)
    : window.setTimeout(work, 200);

function ask(
  client: QueryClient,
  { reads }: BudgetSourceContextValue,
  query: SourceQuery<unknown>,
): Promise<void> {
  return client.prefetchQuery({
    queryKey: query.key,
    queryFn: () => reads.get(query),
    meta: { kinds: query.kinds },
  });
}

/** Asks what the other pages start with while nothing else goes on, so that they open with their content. */
export function useWarmUp(): void {
  const context = useBudgetSource();
  const client = useQueryClient();
  const { today } = useDates();
  useEffect(() => {
    let isOver = false;
    const questions = firstQuestions(today);
    const next = (index: number) => {
      const query = questions[index];
      if (!query || isOver) return;
      whenIdle(() => {
        void ask(client, context, query).then(() => next(index + 1));
      });
    };
    next(0);
    return () => {
      isOver = true;
    };
  }, [client, context, today]);
}
