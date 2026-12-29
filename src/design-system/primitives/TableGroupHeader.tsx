import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useTable } from '../internal/tableContext';
import { media, theme } from '../theme';

import { Heading } from './Heading';
import { Icon } from './Icon';
import { PlainButton } from './PlainButton';

const { color, corner, space } = theme;

type TableGroupHeaderProps = {
  title: string;
  /** Beside the title: the `Menu` of the group. */
  actions?: ReactNode;
  /** The totals of the group, by the id of the column. They stand in the columns they add up. */
  cells?: Readonly<Partial<Record<string, ReactNode>>>;
  isOpen?: boolean;
  onToggle?: () => void;
};

const headerClass = css({
  display: 'grid',
  alignItems: 'center',
  columnGap: space[12],
  height: '44px',
  marginBottom: space[8],
  padding: `0 ${space[20]}`,
  borderRadius: `${corner.card} ${corner.card} 0 0`,
  background: color.band,
  boxShadow: `inset 0 -1px 0 ${color.line}`,
  [media.phone]: { columnGap: space[8], paddingInline: space[16] },
});
// Equal styles share one class, which stands where it was first written. `&&` lets this one win anywhere.
const foldedClass = css({
  '&&': {
    marginBottom: `-${space[8]}`,
    borderRadius: corner.card,
    boxShadow: 'none',
  },
});
const titleClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[4],
  minWidth: 0,
  '& button > svg': { color: color.inkDim },
  // The room around the dots is not room between the words.
  '& > button:not(:first-child)': { margin: `0 -${space[4]}` },
});
const cellClass = css({ minWidth: 0 });
const endClass = css({ textAlign: 'right' });

/** The strip on top of a card inside a `Table`, with the name of the group and its totals. */
export function TableGroupHeader({
  title,
  actions,
  cells = {},
  isOpen = true,
  onToggle,
}: TableGroupHeaderProps) {
  const { t } = useTranslation();
  const { columns, template } = useTable();
  // The title takes every column up to the first total.
  const firstTotal = columns.findIndex(
    column => cells[column.id] !== undefined,
  );
  const span = firstTotal === -1 ? columns.length : Math.max(1, firstTotal);
  const heading = <Heading level={2}>{title}</Heading>;
  return (
    <div
      role="row"
      data-moves="line"
      className={`${headerClass} ${isOpen ? '' : foldedClass}`}
      style={{ gridTemplateColumns: template }}
    >
      <div
        role="rowheader"
        className={titleClass}
        style={{ gridColumn: `span ${span}` }}
      >
        {onToggle ? (
          <PlainButton
            isExpanded={isOpen}
            label={
              isOpen
                ? t('Fold {{name}}', { name: title })
                : t('Unfold {{name}}', { name: title })
            }
            onPress={onToggle}
          >
            {heading}
            <Icon
              name="chevron-down"
              size={16}
              turn={isOpen ? 'none' : 'left'}
            />
          </PlainButton>
        ) : (
          heading
        )}
        {actions}
      </div>
      {columns.slice(span).map(column => (
        <div
          key={column.slot ?? column.id}
          role="cell"
          data-moves="cell"
          data-side={column.align}
          className={`${cellClass} ${column.align === 'end' ? endClass : ''}`}
        >
          {cells[column.id]}
        </div>
      ))}
    </div>
  );
}
