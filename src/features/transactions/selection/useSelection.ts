import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { Transaction } from '@/data';
import { useRangeSelection } from '@/design-system';

const nothing: ReadonlySet<string> = new Set();

/** Which transactions of the list are picked. */
export function useSelection(transactions: readonly Transaction[]) {
  const [ids, setIds] = useState<ReadonlySet<string>>(nothing);
  const allIds = useMemo(
    () => transactions.map(({ id }) => id),
    [transactions],
  );
  const range = useRangeSelection(allIds, ids, setIds);

  // The rows keep the same function, so picking one does not draw all of them again.
  const latest = useRef(range);
  useEffect(() => {
    latest.current = range;
  });
  const toggle = useCallback(
    (id: string, isSelected: boolean, isRange: boolean) =>
      latest.current.toggle(id, isSelected, isRange),
    [],
  );
  const clear = useCallback(() => setIds(nothing), []);
  return {
    ids,
    state: range.state,
    toggle,
    toggleAll: range.toggleAll,
    clear,
    /** The picked ones that are in the list. */
    transactions: useMemo(
      () => transactions.filter(({ id }) => ids.has(id)),
      [transactions, ids],
    ),
  };
}

export type Selection = ReturnType<typeof useSelection>;
