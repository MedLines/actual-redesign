import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';

import { css } from '@emotion/css';

import {
  templateOf,
  TableContext,
  type TableColumn,
  type TableLook,
  type TableRows,
} from '../internal/tableContext';
import { motion } from '../motion';
import { media, theme } from '../theme';

export type { TableColumn };

type TableProps<Id extends string> = {
  /** What the rows are, for screen readers. */
  label: string;
  /** In the order they show. Leave one out to hide it. */
  columns: readonly TableColumn<Id>[];
  /**
   * `list` has rounded rows on one card or several, `register` lines from edge
   * to edge for many transactions, `report` a plain block of figures.
   */
  look?: TableLook;
  /** `large` for rows that end with a `Button`, and for a `report` in a narrow card. */
  rows?: TableRows;
  /** For a `report` with many columns: when they do not fit, they scroll sideways, starting at the end, and the first and the last one stay in sight. */
  isScrollable?: boolean;
  /** `TableHeader`, `TableRow` and, between them, a `Card` with a `TableGroupHeader`. */
  children: ReactNode;
};

const tableClass = css({
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  // The last card reaches the bottom of the page.
  '&:has(> [data-stretched])': { flex: '1 1 auto' },
});
const spacedClass = css({ gap: theme.space[12] });
// A list with this many columns moves them closer when it is narrow.
const manyColumns = 8;
const closeClass = css({
  '@container (max-width: 640px)': {
    '& [role="row"]': { columnGap: theme.space[8] },
  },
});
const registerClass = css({
  '@container (max-width: 800px)': {
    '& :is([role="row"], [data-row-fields])': { columnGap: theme.space[8] },
  },
});
// One grid for all rows, so a long amount moves its column in every row.
const reportClass = css({
  display: 'grid',
  alignContent: 'start',
  columnGap: theme.space[12],
  '& > *': { gridColumn: '1 / -1' },
  [media.phone]: { columnGap: theme.space[8] },
});
const scrollClass = css({
  overflow: 'auto hidden',
  overscrollBehaviorX: 'contain',
  '& > [role="row"] > :is(:first-child, :last-child)': {
    position: 'sticky',
    zIndex: 1,
    alignSelf: 'stretch',
    background: theme.color.card,
  },
  '& > [role="row"] > :first-child': {
    left: 0,
    paddingRight: theme.space[12],
  },
  '& > [role="row"] > :last-child': {
    right: 0,
    paddingLeft: theme.space[12],
  },
  // While there is more to see at a side, the fixed column there casts a shadow on it.
  '& > [role="row"] > :first-child::before': {
    content: '""',
    position: 'absolute',
    insetBlock: 0,
    left: '100%',
    width: theme.space[12],
    background: `linear-gradient(to right, ${theme.color.line}, transparent)`,
    opacity: 0,
    pointerEvents: 'none',
    ...motion.whileMoreBefore,
  },
  '& > [role="row"] > :last-child::before': {
    content: '""',
    position: 'absolute',
    insetBlock: 0,
    right: '100%',
    width: theme.space[12],
    background: `linear-gradient(to left, ${theme.color.line}, transparent)`,
    opacity: 0,
    pointerEvents: 'none',
    ...motion.whileMoreFollows,
  },
});

/** Things of one kind under each other in columns. The columns line up on every card inside it. */
export function Table<Id extends string>({
  label,
  columns,
  look = 'list',
  rows = 'regular',
  isScrollable = false,
  children,
}: TableProps<Id>) {
  const context = useMemo(
    () => ({
      columns,
      template:
        look === 'report' ? 'subgrid' : templateOf(columns, look, isScrollable),
      look,
      rows,
    }),
    [columns, look, rows, isScrollable],
  );
  // The newest month and the total are what people come for.
  const tableRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (isScrollable && table) table.scrollLeft = table.scrollWidth;
  }, [isScrollable, columns.length]);
  return (
    <TableContext value={context}>
      <div
        ref={tableRef}
        role="table"
        aria-label={label}
        className={`${tableClass} ${look === 'list' ? spacedClass : ''} ${look === 'list' && columns.length >= manyColumns ? closeClass : ''} ${look === 'register' ? registerClass : ''} ${look === 'report' ? reportClass : ''} ${isScrollable ? scrollClass : ''}`}
        style={
          look === 'report'
            ? { gridTemplateColumns: templateOf(columns, look, isScrollable) }
            : undefined
        }
        tabIndex={isScrollable ? 0 : undefined}
      >
        {children}
      </div>
    </TableContext>
  );
}
