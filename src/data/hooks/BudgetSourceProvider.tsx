import { type ReactNode, useEffect, useMemo } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import type { BudgetSource, DataKind } from '../BudgetSource';

import { BudgetSourceContext } from './BudgetSourceContext';
import { ReadCache } from './ReadCache';

function dependsOn(
  meta: Record<string, unknown> | undefined,
  changed: ReadonlySet<DataKind>,
): boolean {
  const kinds = meta?.['kinds'];
  return Array.isArray(kinds) && kinds.some(kind => changed.has(kind));
}

/** The source says when something is old, so nothing goes stale with time. */
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, retry: false, networkMode: 'always' },
      mutations: { networkMode: 'always' },
    },
  });
}

export type BudgetSourceProviderProps = {
  source: BudgetSource;
  children: ReactNode;
};

/** Gives every hook in `@/data` its budget, and keeps what they show fresh. */
export function BudgetSourceProvider({
  source,
  children,
}: BudgetSourceProviderProps) {
  // A new source starts with nothing remembered.
  const { context, queryClient } = useMemo(
    () => ({
      context: { source, reads: new ReadCache(source) },
      queryClient: createQueryClient(),
    }),
    [source],
  );

  useEffect(
    () =>
      source.subscribe(changed => {
        context.reads.forget(changed);
        void queryClient.invalidateQueries({
          predicate: ({ meta }) => dependsOn(meta, changed),
        });
      }),
    [source, context, queryClient],
  );

  return (
    <BudgetSourceContext value={context}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </BudgetSourceContext>
  );
}
