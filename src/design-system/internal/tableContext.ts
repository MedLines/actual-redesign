import { createContext, useContext } from 'react';

/** The widths a column can have, so columns line up from one card to the next. In a narrow table the bar gives way first, then the amounts, and the name last. */
export const columnWidths = {
  check: '20px',
  picture: '26px',
  /** For pictures of 28 with more room after them. */
  pictureWide: '32px',
  mark: '24px',
  menu: '24px',
  date: '72px',
  /** `Jul` */
  tiny: '36px',
  short: '74px',
  amount: 'clamp(80px, 9.5cqi + 27px, 95px)',
  amountWide: 'clamp(80px, 15.2cqi, 108px)',
  amountNarrow: 'clamp(64px, 3cqi + 36px, 72px)',
  amountOf: 'minmax(132px, 0.4fr)',
  number: '60px',
  label: 'minmax(88px, 0.6fr)',
  labelNarrow: 'minmax(72px, 0.6fr)',
  text: 'minmax(0, 1.1fr)',
  name: 'minmax(min(132px, 16cqi), 1.1fr)',
  /** For a table with so many columns that the name can't keep 132. */
  nameNarrow: 'minmax(80px, 1.1fr)',
  wide: 'minmax(0, 1.2fr)',
  bar: 'clamp(40px, 38.6cqi - 142px, 133px)',
  barNarrow: 'minmax(24px, 0.4fr)',
  /** Nothing, between two groups of columns. With the space on both sides it is wider than between two columns. */
  between: 'clamp(4px, 5.2cqi - 54px, 28px)',
  /** A bar in most rows and a small `Button` in some, which needs its whole width. */
  barOrButton: 'minmax(56px, 0.4fr)',
  equal: 'minmax(0, 1fr)',
  /** Only for a `report`, where one long amount makes the column wider in every row: numbers that share the width, and numbers in many columns. */
  figure: 'minmax(max-content, 1fr)',
  figureNarrow: 'minmax(52px, max-content)',
} as const;

/** While figures scroll sideways, the names keep this much. */
const scrollingName = 'minmax(120px, 1fr)';

/** Figures take the room they need. Other tables have fields in their cells, which would take too much. */
const reportWidths: Partial<Record<keyof typeof columnWidths, string>> = {
  amount: 'minmax(80px, max-content)',
  amountWide: 'minmax(80px, max-content)',
  amountNarrow: 'minmax(64px, max-content)',
};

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
      if (look === 'report') {
        return reportWidths[column.width] ?? columnWidths[column.width];
      }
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
  /** Another column with the same slot takes its place: its parts stay, and only what they say changes. */
  slot?: string;
};

export type TableLook = 'list' | 'register' | 'report';
export type TableRows = 'regular' | 'large';

type TableContextValue = {
  columns: readonly TableColumn[];
  /** Each column's width, for `grid-template-columns`. In a `report` the table has the columns, and every row takes them over. */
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
