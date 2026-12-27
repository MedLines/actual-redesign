import { createContext, useContext } from 'react';

/** The widths a column can have, so columns line up from one card to the next. In a narrow table the bar gives way first, then the amounts, and the name last. */
export const columnWidths = {
  check: '20px',
  picture: '26px',
  /** For pictures of 28 with more room after them. */
  pictureWide: '32px',
  mark: '24px',
  menu: '24px',
  date: '62px',
  /** `Jul` */
  tiny: '36px',
  short: '74px',
  amount: 'clamp(80px, 9.5cqi + 27px, 95px)',
  amountWide: 'clamp(80px, 15.2cqi, 108px)',
  amountNarrow: 'clamp(64px, 12cqi, 72px)',
  amountOf: 'minmax(132px, 0.4fr)',
  number: '60px',
  label: 'minmax(88px, 0.6fr)',
  text: 'minmax(0, 1.1fr)',
  name: 'minmax(132px, 1.1fr)',
  wide: 'minmax(0, 1.2fr)',
  bar: 'clamp(40px, 38.6cqi - 142px, 133px)',
  barNarrow: 'minmax(32px, 0.4fr)',
  equal: 'minmax(0, 1fr)',
} as const;

/** Rows wider than the table each measure themselves, so the names need one width for all of them. */
const scrollingName = 'clamp(120px, 25cqi, 150px)';

/** Figures in a narrow card take the room they need. Other tables have fields in their cells, which would take too much. */
const growingAmounts = new Set(['amount', 'amountWide', 'amountNarrow']);
const reportWidth = (width: keyof typeof columnWidths) =>
  growingAmounts.has(width)
    ? `minmax(${columnWidths[width]}, max-content)`
    : columnWidths[width];

/** In a register the notes give way before the payee and the category do. */
const registerText = 'minmax(min(112px, 14.5cqi), 1.1fr)';

export const templateOf = (
  columns: readonly TableColumn[],
  look: TableLook,
  isScrollable: boolean,
) =>
  columns
    .map((column, index) => {
      if (isScrollable && index === 0) return scrollingName;
      if (look === 'report' && !isScrollable) return reportWidth(column.width);
      if (look === 'register' && column.width === 'text') return registerText;
      return columnWidths[column.width];
    })
    .join(' ');

/** A row you type in has boxes, so a date and an amount need more room there. */
const editWidths: Partial<Record<keyof typeof columnWidths, string>> = {
  date: '108px',
  label: 'minmax(108px, 0.6fr)',
  amount: '92px',
  mark: '32px',
};

export const editTemplateOf = (columns: readonly TableColumn[]) =>
  columns
    .map(column => editWidths[column.width] ?? columnWidths[column.width])
    .join(' ');

export type TableColumn<Id extends string = string> = {
  id: Id;
  /** Leave it empty for a column that explains itself, such as pictures. */
  label: string;
  width: keyof typeof columnWidths;
  /** Amounts end at the same edge. */
  align?: 'start' | 'end';
  isSortable?: boolean;
};

export type TableLook = 'list' | 'register' | 'report';
export type TableRows = 'regular' | 'large';

type TableContextValue = {
  columns: readonly TableColumn[];
  /** Each column's width, for `grid-template-columns`. */
  template: string;
  look: TableLook;
  rows: TableRows;
};

export const TableContext = createContext<TableContextValue | null>(null);

/** True inside a cell, where words stay on one line. */
export const InCellContext = createContext(false);

export function useTable(): TableContextValue {
  const table = useContext(TableContext);
  if (!table) throw new Error('This part has to stand inside a Table');
  return table;
}
