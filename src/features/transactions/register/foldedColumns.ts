import { createContext, useContext } from 'react';

import type { RegisterColumnId } from './registerColumns';

import type { TableColumn } from '@/design-system';

/** What each column needs before its words are cut, in pixels. */
const neededWidths: Record<string, number> = {
  check: 20,
  date: 62,
  account: 88,
  payee: 130,
  notes: 110,
  group: 88,
  category: 118,
  payment: 74,
  deposit: 74,
  balance: 90,
  cleared: 24,
};
const GAP = 12;
const EDGES = 40;

/** They leave in this order, and then stand under the payee. */
const foldable = ['notes', 'account'] as const satisfies RegisterColumnId[];

const widthOf = (columns: readonly TableColumn[]) =>
  columns.reduce((sum, { id }) => sum + (neededWidths[id] ?? 0) + GAP, 0) +
  EDGES;

export type FoldedColumns = ReadonlySet<string>;

/** The columns that have to leave a list of this width. */
export function columnsToFold(
  columns: readonly TableColumn[],
  width: number,
): FoldedColumns {
  const folded = new Set<string>();
  for (const id of foldable) {
    const left = columns.filter(column => !folded.has(column.id));
    if (widthOf(left) <= width) break;
    if (left.some(column => column.id === id)) folded.add(id);
  }
  return folded;
}

export const FoldedColumnsContext = createContext<FoldedColumns>(new Set());

export const useFoldedColumns = () => useContext(FoldedColumnsContext);
