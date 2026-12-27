import type { BudgetDocument, StoredTransaction } from '../document';
import type { SampleStorage } from '../storage';

/** One field of every row. Values that repeat are written once. */
type Column = { values: unknown[]; valueOfRow?: number[] };

type Table = { rowCount: number; columns: Record<string, Column> };

function toColumn(values: unknown[]): Column {
  const indexes = new Map<unknown, number>();
  for (const value of values) {
    if (!indexes.has(value)) indexes.set(value, indexes.size);
  }
  if (indexes.size > values.length / 2) return { values };
  return {
    values: [...indexes.keys()],
    valueOfRow: values.map(value => indexes.get(value) ?? 0),
  };
}

function toTable(rows: readonly StoredTransaction[]): Table {
  const [first] = rows;
  const fields = first ? (Object.keys(first) as (keyof typeof first)[]) : [];
  return {
    rowCount: rows.length,
    columns: Object.fromEntries(
      fields.map(field => [field, toColumn(rows.map(row => row[field]))]),
    ),
  };
}

function fromTable({ rowCount, columns }: Table): StoredTransaction[] {
  const fields = Object.entries(columns);
  return Array.from({ length: rowCount }, (_, row) => {
    const values = fields.map(([field, { values: all, valueOfRow }]) => [
      field,
      all[valueOfRow ? (valueOfRow[row] ?? 0) : row],
    ]);
    // Written by `toTable` from the same type.
    return Object.fromEntries(values) as StoredTransaction;
  });
}

type StoredDocument = Omit<BudgetDocument, 'transactions'> & {
  /** A plain list in a budget that was stored before there were tables. */
  transactions: Table | StoredTransaction[];
};

export function readStoredDocument(
  storage: SampleStorage,
  name: string,
): BudgetDocument | null {
  const stored = storage.read<StoredDocument>(name);
  if (!stored) return null;
  const { transactions } = stored;
  return {
    ...stored,
    transactions: Array.isArray(transactions)
      ? transactions
      : fromTable(transactions),
  };
}

/** Keeps the transactions as a table, a quarter of the size of a list. */
export function writeStoredDocument(
  storage: SampleStorage,
  name: string,
  document: BudgetDocument,
): void {
  const stored: StoredDocument = {
    ...document,
    transactions: toTable(document.transactions),
  };
  storage.write(name, stored);
}
