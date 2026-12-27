import { Fragment, type ReactNode } from 'react';

import type { MonthDialogProps } from './dialogProps';

import { useBudgetMonth } from '@/data';
import { useFormDialog } from '@/navigation';

type MonthDialogHostProps = {
  name: string;
  children: (props: MonthDialogProps) => ReactNode;
};

/** Reads the month a dialog is about, and starts its form afresh each time. */
export function MonthDialogHost({ name, children }: MonthDialogHostProps) {
  const { key, isOpen, itemId, close } = useFormDialog(name);
  const { data: budget } = useBudgetMonth(itemId ?? '');
  if (!itemId || budget?.month !== itemId || budget.type !== 'envelope') {
    return null;
  }
  return (
    <Fragment key={key}>
      {children({ budget, isOpen, onClose: close })}
    </Fragment>
  );
}
