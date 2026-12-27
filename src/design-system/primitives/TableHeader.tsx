import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { ColumnGroups, type ColumnGroup } from '../internal/ColumnGroups';
import type { Cells } from '../internal/TableCells';
import { useTable, type TableColumn } from '../internal/tableContext';
import { media, theme } from '../theme';

import { Checkbox } from './Checkbox';
import { Heading } from './Heading';
import { Icon } from './Icon';
import { PlainButton } from './PlainButton';

const { color, corner, space, text } = theme;

export type TableSort = { columnId: string; direction: 'asc' | 'desc' };

type TableHeaderProps = {
  /** Names the whole table in the first column of a `list`. */
  title?: string;
  /** Beside the title, such as a note. */
  actions?: ReactNode;
  /** The totals of the whole table, by the id of the column. They stand under its name. */
  cells?: Cells;
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  /** Names over several columns, such as a month over its amounts. */
  groups?: readonly ColumnGroup[];
  /** Stays under the header of the page while the list scrolls. */
  isSticky?: boolean;
  /** The box that picks every row. It stands in the column with the id `check`. */
  selection?: {
    state: 'none' | 'some' | 'all';
    label: string;
    onChange: (picksAll: boolean) => void;
  };
};

const looks = {
  list: css({
    minHeight: '52px',
    padding: `0 ${space[20]}`,
    borderRadius: corner.card,
    background: color.card,
    boxShadow: theme.shadow.card,
  }),
  register: css({
    position: 'sticky',
    zIndex: 2,
    top: 0,
    height: '37px',
    marginBottom: space[8],
    padding: `0 ${space[20]}`,
    borderBottom: `1px solid ${color.line}`,
    background: color.card,
  }),
  report: css({
    height: space[32],
    borderBottom: `1px solid ${color.line}`,
  }),
};
const headerClass = css({
  display: 'grid',
  alignItems: 'center',
  columnGap: space[12],
  color: color.inkSoft,
  fontSize: text.small,
  [media.phone]: { columnGap: space[8] },
});
const edgeClass = css({ [media.phone]: { paddingInline: space[16] } });
// On the line where the title of another card stands.
const reportTitleClass = css({
  marginTop: `-${space[8]}`,
  borderBottom: 0,
  [media.phone]: {
    '& h2': {
      color: color.inkSoft,
      fontSize: text.small,
      fontWeight: theme.weight.regular,
      letterSpacing: 'normal',
    },
  },
});
const listTitleClass = css({
  [media.phone]: { '& h2': { fontSize: text.body } },
});
const withTotalsClass = css({ alignItems: 'end', paddingBlock: space[12] });
const withGroupsClass = css({ rowGap: space[4], paddingBlock: space[12] });
// The strip behind it hides what scrolls past in the gap under the page header.
const stickyClass = css({
  position: 'sticky',
  zIndex: 3,
  top: '76px',
  '&::before': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    insetInline: 0,
    top: `-${space[12]}`,
    height: space[32],
    background: color.page,
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    borderRadius: corner.card,
    background: color.card,
  },
  [media.phone]: { position: 'static' },
});
const titleClass = css({
  color: color.ink,
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minWidth: 0,
  '& > h2': { flexShrink: 0, maxWidth: '100%' },
  // The room around the picture of a button is not room between the words.
  '& > :not(h2)': { margin: `0 -${space[4]}` },
});
const totalClass = css({
  display: 'grid',
  gap: space[4],
  width: '100%',
  minWidth: 0,
  lineHeight: space[16],
  '& > :last-child': {
    display: 'grid',
    alignItems: 'center',
    minHeight: space[24],
    color: color.ink,
  },
});
const cellClass = css({ display: 'flex', alignItems: 'center', minWidth: 0 });
const endClass = css({ justifyContent: 'flex-end', textAlign: 'right' });

const ariaSort = { asc: 'ascending', desc: 'descending' } as const;

/** The names of the columns. A name you can press sorts by it. */
export function TableHeader({
  title,
  actions,
  cells,
  sort,
  onSortChange,
  groups,
  isSticky = false,
  selection,
}: TableHeaderProps) {
  const { columns, template, look } = useTable();

  const label = (column: TableColumn, index: number): ReactNode => {
    if (column.id === 'check' && selection) {
      return (
        <Checkbox
          label={selection.label}
          isSelected={selection.state === 'all'}
          isIndeterminate={selection.state === 'some'}
          onChange={selection.onChange}
        />
      );
    }
    if (index === 0 && title !== undefined) {
      return (
        <div className={titleClass}>
          <Heading level={2}>{title}</Heading>
          {actions}
        </div>
      );
    }
    if (!column.isSortable || !onSortChange) return column.label;
    const isSorted = sort?.columnId === column.id;
    return (
      <PlainButton
        onPress={() =>
          onSortChange({
            columnId: column.id,
            direction: isSorted && sort.direction === 'desc' ? 'asc' : 'desc',
          })
        }
      >
        {column.label}
        {isSorted && (
          <Icon
            name="chevron-down"
            size={14}
            turn={sort.direction === 'asc' ? 'over' : 'none'}
          />
        )}
      </PlainButton>
    );
  };

  // The title runs over the picture, and in a report over the columns without a name.
  let titleSpan =
    title !== undefined && columns[0]?.width.startsWith('picture') ? 2 : 1;
  while (
    title !== undefined &&
    look === 'report' &&
    columns[titleSpan]?.label === ''
  ) {
    titleSpan += 1;
  }
  const shown = columns.filter((_, index) => index === 0 || index >= titleSpan);

  // Under names over several columns, everything but the title goes to a second line.
  const placeOf = (column: TableColumn, index: number) => {
    const span = `span ${index === 0 ? titleSpan : 1}`;
    if (!groups) return { gridColumn: span };
    const isTitle = index === 0 && title !== undefined;
    return {
      gridRow: isTitle ? 1 : 2,
      gridColumn: `${columns.indexOf(column) + 1} / ${span}`,
    };
  };

  return (
    <div
      role="row"
      data-table-header
      className={`${headerClass} ${looks[look]} ${look === 'report' ? '' : edgeClass} ${look === 'report' ? (title === undefined ? '' : reportTitleClass) : listTitleClass} ${cells ? withTotalsClass : ''} ${groups ? withGroupsClass : ''} ${isSticky ? stickyClass : ''}`}
      style={{ gridTemplateColumns: template }}
    >
      {groups && <ColumnGroups groups={groups} />}
      {shown.map((column, index) => (
        <div
          key={column.id}
          role="columnheader"
          className={`${cellClass} ${column.align === 'end' ? endClass : ''}`}
          style={placeOf(column, index)}
          aria-sort={
            sort?.columnId === column.id ? ariaSort[sort.direction] : undefined
          }
        >
          {cells?.[column.id] === undefined ? (
            label(column, index)
          ) : (
            <div className={totalClass}>
              {label(column, index)}
              <div>{cells[column.id]}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
