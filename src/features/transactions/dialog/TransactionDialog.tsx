import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AddTransactionDialog } from './AddTransactionDialog';
import { EditTransactionDialog } from './EditTransactionDialog';
import { readTransactionDialogItem } from './transactionDialogItem';

import { type Transaction, useAccounts, useTransactions } from '@/data';
import { Dialog, EmptyState } from '@/design-system';
import { useFormDialog } from '@/navigation';

/** Adds a transaction, or changes the one in the address. */
export function TransactionDialog() {
  const { t } = useTranslation();
  const { key, isOpen, itemId, close } = useFormDialog('transaction');
  const { data } = useTransactions();
  const { data: accounts } = useAccounts();
  const item = readTransactionDialogItem(itemId);
  const found =
    item.kind === 'edit'
      ? data?.transactions.find(
          ({ id, subtransactions }) =>
            id === item.transactionId ||
            subtransactions.some(part => part.id === item.transactionId),
        )
      : undefined;
  // One that is just deleted stays while the dialog leaves.
  const [last, setLast] = useState<Transaction>();
  if (found && found !== last && isOpen) setLast(found);
  const shown = found ?? (isOpen ? undefined : last);

  // The form starts with an account, so it waits for them.
  if (!accounts || (!isOpen && key === 0)) return null;
  if (item.kind === 'add') {
    return (
      <AddTransactionDialog
        key={key}
        defaults={item}
        isOpen={isOpen}
        onClose={close}
      />
    );
  }
  if (shown) {
    return (
      <EditTransactionDialog
        key={key}
        transaction={shown}
        isOpen={isOpen}
        onClose={close}
      />
    );
  }
  return (
    <Dialog
      title={t('Edit transaction')}
      isOpen={isOpen && data !== undefined}
      onOpenChange={close}
    >
      <EmptyState>{t('This transaction is not here any more.')}</EmptyState>
    </Dialog>
  );
}
