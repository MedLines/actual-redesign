import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { fieldsInRows } from '../internal/styles';
import { Card } from '../primitives/Card';
import { theme } from '../theme';

const { color, space, text } = theme;

type FieldRowsProps = {
  /** `TextField`, `Autocomplete`, `DateField`, `Select`, or a `Field` around a `Switch`. */
  children: ReactNode;
};

const labelWidth = '88px';
const rowsClass = css({
  ...fieldsInRows,
  // React Aria keeps the options of a list in a hidden template.
  '& > :not(template)': {
    display: 'grid',
    gridTemplateColumns: `${labelWidth} minmax(0, 1fr)`,
    alignItems: 'center',
    columnGap: space[12],
    minHeight: '56px',
    padding: `0 ${space[16]}`,
  },
  '& > * > :first-child': {
    margin: 0,
    color: color.inkSoft,
    fontSize: text.body,
  },
  // Help and errors stand under the value.
  '& > * > :nth-child(n + 3)': { gridColumn: 2, margin: `0 0 ${space[8]}` },
});

/** The fields of a form on a phone, as rows of one card with the labels at the left. On a wide window use a `Grid`. */
export function FieldRows({ children }: FieldRowsProps) {
  return (
    <Card inset="rows">
      <div className={rowsClass}>{children}</div>
    </Card>
  );
}
