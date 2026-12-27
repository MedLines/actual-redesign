import { useCallback, useRef, useState } from 'react';

import type { RegisterColumnId } from './registerColumns';
import type { EditRowHandle } from './TransactionEditRow';

import type { Transaction } from '@/data';

type Editing = { id: string; columnId: RegisterColumnId };

/** Which row is open for changes. Opening another one finishes the first. */
export function useRegisterEditing() {
  const [editing, setEditing] = useState<Editing | null>(null);
  const openRow = useRef<EditRowHandle>(null);

  const start = useCallback(
    async ({ id }: Pick<Transaction, 'id'>, columnId: RegisterColumnId) => {
      if (openRow.current && !(await openRow.current.finish())) return;
      setEditing({ id, columnId });
    },
    [],
  );
  const close = useCallback(
    (id: string) =>
      setEditing(current => (current?.id === id ? null : current)),
    [],
  );
  return { editing, openRow, start, close };
}
