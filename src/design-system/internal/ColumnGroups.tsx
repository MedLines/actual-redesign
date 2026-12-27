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
};

const groupClass = css({
  display: 'flex',
  gridRow: 1,
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[8],
  minWidth: 0,
  color: theme.color.ink,
});

/** The line above the names of the columns. */
export function ColumnGroups({ groups }: { groups: readonly ColumnGroup[] }) {
  const { columns } = useTable();
  return groups.map(group => {
    const start = columns.findIndex(({ id }) => id === group.columnIds[0]);
    return (
      <div
        key={group.id}
        role="columnheader"
        className={groupClass}
        style={{
          gridColumn: `${start + 1} / span ${group.columnIds.length}`,
        }}
      >
        <div>{group.title}</div>
        {group.end && <div>{group.end}</div>}
      </div>
    );
  });
}
