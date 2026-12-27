import type { FormEvent, ReactNode } from 'react';

import { css } from '@emotion/css';

import { TableCells, type Cells } from '../internal/TableCells';
import { editTemplateOf, useTable } from '../internal/tableContext';
import { theme } from '../theme';

const { color, corner, shadow, space } = theme;

type TableEditRowProps = {
  label: string;
  /** Fields with `look="row"`, by the id of the column. */
  cells: Cells;
  /** Under the fields: the parts of a split. */
  children?: ReactNode;
  /** The buttons, `size="small"`. */
  actions: ReactNode;
  onSubmit: () => void;
  onCancel: () => void;
};

const formClass = css({
  position: 'relative',
  display: 'grid',
  gap: space[8],
  margin: `${space[4]} ${space[8]}`,
  padding: space[12],
  borderRadius: corner.card,
  background: color.card,
  boxShadow: shadow.editing,
});
const fieldsClass = css({
  display: 'grid',
  alignItems: 'center',
  columnGap: space[12],
});
const actionsClass = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: space[8],
});

/** A row of a `Table` while you change it. Enter keeps the change, Escape forgets it. */
export function TableEditRow({
  label,
  cells,
  children,
  actions,
  onSubmit,
  onCancel,
}: TableEditRowProps) {
  const { columns } = useTable();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <div role="row">
      <div role="cell">
        <form
          className={formClass}
          data-moves="form"
          aria-label={label}
          noValidate
          onSubmit={submit}
          onKeyDown={event => {
            if (event.key === 'Escape' && !event.defaultPrevented) onCancel();
          }}
        >
          <div
            data-row-fields
            className={fieldsClass}
            style={{ gridTemplateColumns: editTemplateOf(columns) }}
          >
            <TableCells cells={cells} areFields />
          </div>
          {children}
          <div className={actionsClass}>{actions}</div>
        </form>
      </div>
    </div>
  );
}
