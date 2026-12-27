import { useCallback, useRef, useState } from 'react';

import type { RegisterColumnId } from './registerColumns';
import type { EditRowHandle } from './TransactionEditRow';

import type { Transaction } from '@/data';

type Editing = { id: string; columnId: RegisterColumnId };

/** Which row is open for changes. Opening another one finishes the first. */
export function useRegisterEditing() {
  const [editing, setEditing] = useState<Editing | null>(null);
  const openRow = useRef<EditRowHandle>(null);
  /** Takes the place of the open row in one step, once that is saved. */
  const next = useRef<Editing>(null);

  const start = useCallback(
    async ({ id }: Pick<Transaction, 'id'>, columnId: RegisterColumnId) => {
      const editing = { id, columnId };
      next.current = editing;
      const isFinished = !openRow.current || (await openRow.current.finish());
      next.current = null;
      if (isFinished) setEditing(editing);
    },
    [],
  );
  const close = useCallback(
    (id: string) =>
      setEditing(current => (current?.id === id ? next.current : current)),
    [],
  );
  return { editing, openRow, start, close };
}
