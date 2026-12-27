import { AddAccountForm } from './AddAccountForm';

import { useFormDialog } from '@/navigation';

/** Adds an account by hand. The address can say which group it goes in. */
export function AddAccountDialog() {
  const { key, isOpen, itemId, close } = useFormDialog('add-account');
  return (
    <AddAccountForm
      key={key}
      groupId={itemId === 'offbudget' ? null : itemId}
      startsOffBudget={itemId === 'offbudget'}
      isOpen={isOpen}
      onClose={close}
    />
  );
}
