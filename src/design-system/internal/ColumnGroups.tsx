import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme } from '../theme';

import { useTable } from './tableContext';

export type ColumnGroup = {
  id: string;
  /** The columns below it. They stand beside each other. */
  columnIds: readonly string[];
  title: ReactNode;
  /** At the end, such as what is left to budget. */
  end?: ReactNode;
  /** The one that was chosen. */
  isCurrent?: boolean;
};

const groupClass = css({
  display: 'flex',
  gridRow: 1,
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[8],
  height: '100%',
  minWidth: 0,
  color: theme.color.ink,
  // As wide as its own columns, so it shows where the group ends.
  boxShadow: `inset 0 -1px 0 ${theme.color.line}`,
});
const titleClass = css({ flexShrink: 0 });
const endClass = css({ minWidth: 0 });
const currentClass = css({
  '&&': { boxShadow: `inset 0 -2px 0 ${theme.color.ink}` },
});

/** The line above the names of the columns. */
export function ColumnGroups({ groups }: { groups: readonly ColumnGroup[] }) {
  const { columns } = useTable();
  return groups.map(group => {
    const start = columns.findIndex(({ id }) => id === group.columnIds[0]);
    return (
      <div
        key={columns[start]?.slot ?? group.id}
        role="columnheader"
        data-moves="line"
        className={`${groupClass} ${group.isCurrent ? currentClass : ''}`}
        style={{
          gridColumn: `${start + 1} / span ${group.columnIds.length}`,
        }}
      >
        <div data-moves="cell" data-side="bar" className={titleClass}>
          {group.title}
        </div>
        {group.end && (
          <div data-moves="cell" data-side="end" className={endClass}>
            {group.end}
          </div>
        )}
      </div>
    );
  });
}
