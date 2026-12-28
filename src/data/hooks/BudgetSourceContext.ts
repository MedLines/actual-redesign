import { createContext, use, useSyncExternalStore } from 'react';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { BudgetSource } from '../BudgetSource';

import type { ReadCache, SourceQuery } from './ReadCache';

export type BudgetSourceContextValue = {
  source: BudgetSource;
  reads: ReadCache;
};

export const BudgetSourceContext =
  createContext<BudgetSourceContextValue | null>(null);

export function useBudgetSource(): BudgetSourceContextValue {
  const value = use(BudgetSourceContext);
  if (!value) throw new Error('Put the app inside a BudgetSourceProvider');
  return value;
}

/** The day the open budget is read on. A sample has its own. */
export function useToday(): string {
  const { source } = useBudgetSource();
  return useSyncExternalStore(source.subscribe, source.today);
}

/** Whether the open budget came out of Actual, and not from the sample. */
export function useIsFromActual(): boolean {
  const { source } = useBudgetSource();
  return useSyncExternalStore(source.subscribe, source.isFromActual);
}

/** Whether an account of the open budget can be linked to a bank. */
export function useHasBanks(): boolean {
  const { source } = useBudgetSource();
  return useSyncExternalStore(source.subscribe, source.hasBanks);
}

/** The address of a server that is made up. `null` when it is real. */
export function useDemoServer(): string | null {
  const { source } = useBudgetSource();
  return useSyncExternalStore(source.subscribe, source.demoServer);
}

/**
 * Asks a question and asks again when the answer may have changed. While the
 * answer to a new question is on its way, `data` is still the previous one and
 * `isPlaceholderData` is `true`.
 */
export function useSourceQuery<Data>(
  query: SourceQuery<Data>,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const { reads } = useBudgetSource();
  return useQuery({
    queryKey: query.key,
    queryFn: () => reads.get(query),
    placeholderData: keepPreviousData,
    meta: { kinds: query.kinds },
    enabled,
  });
}
