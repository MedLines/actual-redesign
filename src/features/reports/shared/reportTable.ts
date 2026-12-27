import type { Currency } from '@/lib/currencies';
import { toUnits } from '@/lib/money';

/** The figures of a report, to read as a table and to take along as a file. */
export type ReportTableData = {
  label: string;
  columns: readonly ReportTableColumn[];
  rows: readonly ReportTableRow[];
  total?: ReportTableRow;
};

export type ReportTableColumn = {
  id: string;
  label: string;
  isWideOnly?: boolean;
  isSortable?: boolean;
  /** Words instead of numbers. The first column always has words. */
  isText?: boolean;
};

export type ReportTableRow = {
  id: string;
  cells: Readonly<Record<string, ReportTableCell>>;
  /** Stands under another row, as a category does under its group. */
  isPart?: boolean;
};

/** `href` leads to the transactions behind the cell. */
export type ReportTableCell =
  | { text: string; href?: string }
  | {
      amount: number;
      href?: string;
      sign?: 'always';
      /** Leaves out the cents, where many columns stand beside each other. */
      isWhole?: boolean;
    };

const quote = (text: string) => `"${text.replaceAll('"', '""')}"`;

/** Amounts are plain numbers, so that any spreadsheet can count with them. */
export function toCsv(
  { columns, rows, total }: ReportTableData,
  currency: Currency,
): string {
  const lines = [...rows, ...(total ? [total] : [])].map(({ cells }) =>
    columns.map(({ id }) => {
      const cell = cells[id];
      if (!cell) return '';
      return 'amount' in cell
        ? toUnits(cell.amount, currency).toFixed(currency.decimalPlaces)
        : cell.text;
    }),
  );
  return [columns.map(({ label }) => label), ...lines]
    .map(line => line.map(quote).join(','))
    .join('\n');
}
