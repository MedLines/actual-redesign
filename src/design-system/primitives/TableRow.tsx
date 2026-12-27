import { useRef, type ReactNode } from 'react';

import { css } from '@emotion/css';

import { putAside } from '../internal/styles';
import { TableCells, type Cells } from '../internal/TableCells';
import { useTable } from '../internal/tableContext';
import { media, theme } from '../theme';

import { Checkbox } from './Checkbox';

const { color, corner, size, space } = theme;

type TableRowProps = {
  /** What stands in each column, by the id of the column. */
  cells: Cells;
  /** Puts a box in the column with the id `check`. */
  selection?: {
    isSelected: boolean;
    label: string;
    /** `isRange` is true with shift: everything since the last pick. */
    onChange: (isSelected: boolean, isRange: boolean) => void;
  };
  /** `child` is a part of the row above, `upcoming` has not happened yet, `total` adds up. */
  kind?: 'regular' | 'child' | 'upcoming' | 'total';
  /** Hidden or finished, and shown because someone asked for it. */
  isDimmed?: boolean;
  /** A line above it, where a new day starts. */
  hasDivider?: boolean;
  /** Shows that its panel or menu is open. */
  isCurrent?: boolean;
  /** Under the row, such as the parts of a split. */
  children?: ReactNode;
};

const looks = {
  list: css({
    minHeight: size.row,
    margin: `0 ${space[8]}`,
    padding: `0 ${space[12]}`,
    borderRadius: corner.row,
    [media.phone]: { paddingInline: space[8] },
  }),
  register: css({
    minHeight: size.row,
    padding: `0 ${space[20]}`,
    contentVisibility: 'auto',
    containIntrinsicSize: 'auto 36px',
    [media.phone]: { paddingInline: space[16] },
  }),
  report: css({
    minHeight: space[32],
    '--bar-height': '14px',
    [media.phone]: { minHeight: space[40] },
  }),
};
const sumLineClass = css({ borderTop: `1px solid ${color.line}` });
const largeClasses = {
  list: css({ '&&': { minHeight: '44px' } }),
  register: css({ '&&': { minHeight: '44px' } }),
  report: css({ '&&': { minHeight: size.row } }),
};
const kinds = {
  regular: '',
  child: css({ '& [role="cell"]': { color: color.inkDim } }),
  // The last one ends what is still to come: a line and some room.
  upcoming: css({
    background: color.band,
    '&:not(:has(+ [data-upcoming]))': {
      marginBottom: space[8],
      borderBottom: `1px solid ${color.line}`,
    },
    // The row after it may stand in a box of its own, where a long list draws only what is in sight.
    '& + :not([data-upcoming])::before, & + :not([data-upcoming]) > :first-child::before':
      { display: 'none' },
  }),
  total: css({ fontWeight: theme.weight.medium }),
};
const rowClass = css({
  position: 'relative',
  display: 'grid',
  alignItems: 'center',
  columnGap: space[12],
  fontVariantNumeric: 'tabular-nums',
  '&[aria-selected="true"]': { background: color.fill },
  [media.hover]: {
    '&:hover:not([aria-selected="true"])': { background: color.rowHover },
  },
  [media.phone]: { columnGap: space[8] },
});
const dimmedClass = css(putAside);
const dividerClass = css({
  '&::before': {
    content: '""',
    position: 'absolute',
    insetInline: space[20],
    top: 0,
    height: '1px',
    background: color.line,
  },
  // The header has a line of its own. A row may stand in a box, such as the one of its menu.
  '[data-table-header] + &::before, [data-table-header] + * > &::before': {
    display: 'none',
  },
});

/** One thing in a `Table`. */
export function TableRow({
  cells,
  selection,
  kind = 'regular',
  isDimmed = false,
  hasDivider = false,
  isCurrent = false,
  children,
}: TableRowProps) {
  const { template, look, rows } = useTable();
  // The change of a checkbox does not say whether shift was held, the press before it does.
  const isRange = useRef(false);
  const check = selection && (
    <span
      onPointerDownCapture={event => {
        isRange.current = event.shiftKey;
      }}
      onKeyDownCapture={event => {
        isRange.current = event.shiftKey;
      }}
    >
      <Checkbox
        look={look === 'register' ? 'pale' : 'row'}
        label={selection.label}
        isSelected={selection.isSelected}
        onChange={isSelected => selection.onChange(isSelected, isRange.current)}
      />
    </span>
  );
  return (
    <>
      <div
        role="row"
        data-moves="row"
        data-upcoming={kind === 'upcoming' || undefined}
        aria-selected={selection?.isSelected || isCurrent}
        className={`${rowClass} ${looks[look]} ${rows === 'large' ? largeClasses[look] : ''} ${kinds[kind]} ${kind === 'total' && look === 'report' ? sumLineClass : ''} ${isDimmed ? dimmedClass : ''} ${hasDivider ? dividerClass : ''}`}
        style={{ gridTemplateColumns: template }}
      >
        <TableCells cells={check ? { ...cells, check } : cells} />
      </div>
      {children}
    </>
  );
}
