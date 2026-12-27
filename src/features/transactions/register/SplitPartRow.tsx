import type { RegisterColumnId } from './registerColumns';
import { type RowNames, transactionCells } from './transactionCells';

import type { Transaction } from '@/data';
import { TableRow } from '@/design-system';

type SplitPartRowProps = {
  part: Transaction;
  whole: Transaction;
  names: RowNames;
  labelOf: (columnId: RegisterColumnId) => string;
  onEdit?: (columnId: RegisterColumnId) => void;
  onPickTag?: (tag: string) => void;
};

/** One part of a split. Its payee shows only when it is another one. */
export function SplitPartRow({
  part,
  whole,
  names,
  ...options
}: SplitPartRowProps) {
  return (
    <TableRow
      kind="child"
      cells={transactionCells(part, { names, whole, ...options })}
    />
  );
}
