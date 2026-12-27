import type { ReactNode } from 'react';

type TableActionProps = {
  /** A `Button`, or a `Card` with one. */
  children: ReactNode;
};

/** A row of a `Table` with one thing to press instead of cells: show more, or add one. */
export function TableAction({ children }: TableActionProps) {
  return (
    <div role="row">
      <div role="cell">{children}</div>
    </div>
  );
}
