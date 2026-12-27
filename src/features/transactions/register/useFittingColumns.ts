import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import { columnsToFold } from './foldedColumns';

import type { TableColumn } from '@/design-system';

/** Takes out the columns the list has no room for. It looks at the list, not at the window. */
export function useFittingColumns(columns: readonly TableColumn[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(Number.POSITIVE_INFINITY);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The width changes with every pixel, what has to leave only rarely.
  const foldedIds = [...columnsToFold(columns, width)].join(' ');
  return useMemo(() => {
    const folded = new Set(foldedIds === '' ? [] : foldedIds.split(' '));
    return {
      ref,
      folded,
      fitting: columns.filter(({ id }) => !folded.has(id)),
    };
  }, [columns, foldedIds]);
}
