import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme } from '../theme';

import { truncate } from './styles';
import { InCellContext, useTable } from './tableContext';

export type Cells = Readonly<Partial<Record<string, ReactNode>>>;

const cellClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  minWidth: 0,
  '& > *': { minWidth: 0 },
});
const endClass = css({ justifyContent: 'flex-end', textAlign: 'right' });
// A menu is wider than its column, so its dots end where the amounts end.
const menuClass = css({ marginRight: `-${theme.space[8]}` });

const wordsClass = css(truncate);

const onOneLine = (content: ReactNode) =>
  typeof content === 'string' ? (
    <span className={wordsClass}>{content}</span>
  ) : (
    content
  );

/** One cell for each column of the table, in the order of the columns. */
export function TableCells({ cells }: { cells: Cells }) {
  const { columns } = useTable();
  return (
    <InCellContext value>
      {columns.map(column => (
        <div
          key={column.id}
          role="cell"
          className={`${cellClass} ${column.align === 'end' ? endClass : ''} ${column.width === 'menu' ? menuClass : ''}`}
        >
          {onOneLine(cells[column.id])}
        </div>
      ))}
    </InCellContext>
  );
}
