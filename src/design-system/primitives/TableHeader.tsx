import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { ColumnGroups, type ColumnGroup } from '../internal/ColumnGroups';
import { stuckCard } from '../internal/styles';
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
// One height for both, so the rows below stay where they are when one becomes the other.
const withTwoLinesClass = css({
  alignItems: 'end',
  height: '80px',
  paddingBlock: space[16],
});
// The same height in two equal halves, with the line under the groups in the middle.
const withGroupsClass = css({
  gridTemplateRows: '1fr 1fr',
  height: '80px',
});
const stickyClass = css(stuckCard);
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
const cellClass = css({ display: 'flex', alignItems: 'center', minWidth: 0 });
const endClass = css({ justifyContent: 'flex-end', textAlign: 'right' });
const withTotalClass = css({ flexWrap: 'wrap', rowGap: space[4] });
const labelClass = css({
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
  lineHeight: space[20],
});
const totalLabelClass = css({ '&&': { lineHeight: space[16] } });
const totalClass = css({
  display: 'grid',
  alignItems: 'center',
  width: '100%',
  height: space[24],
  color: color.ink,
});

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
        <div
          key={cells ? 'total' : 'name'}
          data-moves="cell"
          className={titleClass}
        >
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
      gridRow: isTitle ? '1 / span 2' : 2,
      gridColumn: `${columns.indexOf(column) + 1} / ${span}`,
    };
  };

  const headers = shown.map((column, index) => (
    <div
      key={column.slot ?? column.id}
      role="columnheader"
      data-moves={look === 'list' ? 'line' : undefined}
      className={`${cellClass} ${column.align === 'end' ? endClass : ''} ${cells?.[column.id] === undefined ? '' : withTotalClass}`}
      style={placeOf(column, index)}
      aria-sort={
        sort?.columnId === column.id ? ariaSort[sort.direction] : undefined
      }
    >
      {index === 0 && title !== undefined ? (
        label(column, index)
      ) : (
        // Totals and names of months are two headers in one place: one fades in for the other.
        <div
          key={cells ? 'total' : 'name'}
          data-moves={look === 'list' ? 'cell' : undefined}
          data-side={column.align}
          className={`${labelClass} ${cells?.[column.id] === undefined ? '' : totalLabelClass}`}
        >
          {label(column, index)}
        </div>
      )}
      {cells?.[column.id] !== undefined && (
        <div data-moves="cell" data-side={column.align} className={totalClass}>
          {cells[column.id]}
        </div>
      )}
    </div>
  ));

  return (
    <div
      role="row"
      data-table-header
      data-moves={look === 'list' ? 'line' : undefined}
      className={`${headerClass} ${looks[look]} ${look === 'report' ? '' : edgeClass} ${look === 'report' ? (title === undefined ? '' : reportTitleClass) : listTitleClass} ${groups ? withGroupsClass : cells ? withTwoLinesClass : ''} ${isSticky ? stickyClass : ''}`}
      style={{ gridTemplateColumns: template }}
    >
      {/* The keyboard goes through it from the left: the title, the groups, the columns. */}
      {headers.slice(0, 1)}
      {groups && <ColumnGroups groups={groups} />}
      {headers.slice(1)}
    </div>
  );
}
