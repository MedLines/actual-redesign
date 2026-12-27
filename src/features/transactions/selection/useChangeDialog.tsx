import { type ReactNode, useState } from 'react';

import type { ChangeableField } from './changeableFields';
import { ChangeDialog } from './ChangeDialog';

import type { Transaction } from '@/data';

type Changing = {
  field: ChangeableField;
  transactions: readonly Transaction[];
  isOpen: boolean;
};

/** The dialog that changes one field of some transactions, and what opens it. */
export function useChangeDialog(): [
  ReactNode,
  (field: ChangeableField, transactions: readonly Transaction[]) => void,
] {
  const [changing, setChanging] = useState<Changing | null>(null);
  const dialog = changing && (
    <ChangeDialog
      key={`${changing.field} ${changing.transactions.map(({ id }) => id).join()}`}
      {...changing}
      onClose={() => setChanging({ ...changing, isOpen: false })}
    />
  );
  return [
    dialog,
    (field, transactions) => setChanging({ field, transactions, isOpen: true }),
  ];
}
