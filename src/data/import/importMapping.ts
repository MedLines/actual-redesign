import type { ImportMapping, ImportRow } from '../types';

import { looksLikeDate } from './importDates';

const ROWS_TO_READ = 20;
const looksLikeAmount = /^-?[.,\d]+$/;

/** Whether most of what the first rows have in this column is a date. */
function holdsDates(column: string, rows: readonly ImportRow[]): boolean {
  const values = rows
    .slice(0, ROWS_TO_READ)
    .map(row => row[column] ?? '')
    .filter(value => value !== '');
  return values.filter(looksLikeDate).length > values.length / 2;
}

/**
 * Guesses which column is which, by its name and then by what is in it. Follows
 * getInitialMappings in Actual's ImportTransactionsModal. Not in Actual: dates
 * with dots, and that a column of dates is never taken for anything else.
 */
export function guessMapping(
  columns: readonly string[],
  rows: readonly ImportRow[],
): ImportMapping {
  const [first = {}] = rows;
  const taken = new Set<string>();
  const take = (column: string | undefined): string | null => {
    if (column === undefined) return null;
    taken.add(column);
    return column;
  };
  const dates = columns.filter(column => holdsDates(column, rows));
  const others = columns.filter(column => !dates.includes(column));
  const named = (name: string) =>
    others.find(
      column => !taken.has(column) && column.toLowerCase().includes(name),
    );
  const remaining = () => others.find(column => !taken.has(column));

  const date = take(dates[0] ?? named('date'));
  const outflow = take(named('outflow') ?? named('debit'));
  const inflow = take(named('inflow') ?? named('credit'));
  const isSplit = outflow !== null && inflow !== null;
  const amount = isSplit
    ? null
    : take(
        named('amount') ??
          others.find(
            column =>
              !taken.has(column) && looksLikeAmount.test(first[column] ?? ''),
          ),
      );
  const category = take(named('category'));
  const payee = take(named('payee') ?? remaining());
  const notes = take(named('notes') ?? remaining());
  return {
    date,
    payee,
    notes,
    category,
    amount,
    inflow: isSplit ? inflow : null,
    outflow: isSplit ? outflow : null,
    inOut: null,
  };
}

/** Whether a remembered mapping still fits the columns of this file. */
export function mappingFits(
  mapping: ImportMapping,
  columns: readonly string[],
): boolean {
  return Object.values(mapping).every(
    column => column === null || columns.includes(column),
  );
}
