import { CloseAccountDialog } from './CloseAccountDialog';
import { PutInGroupDialog } from './PutInGroupDialog';
import { RenameAccountDialog } from './RenameAccountDialog';

import { useAccounts } from '@/data';
import { useFormDialog } from '@/navigation';

/** Renames, groups and closes the account in the address. */
export function AccountDialogs() {
  const { data: accounts } = useAccounts();
  const rename = useFormDialog('rename-account');
  const group = useFormDialog('account-group');
  const closing = useFormDialog('close-account');
  const accountOf = (id: string | null) =>
    accounts?.find(account => account.id === id);
  const renamed = accountOf(rename.itemId);
  const grouped = accountOf(group.itemId);
  const closed = accountOf(closing.itemId);
  return (
    <>
      {renamed && (
        <RenameAccountDialog
          key={`rename ${rename.key}`}
          account={renamed}
          isOpen={rename.isOpen}
          onClose={rename.close}
        />
      )}
      {grouped && (
        <PutInGroupDialog
          key={`group ${group.key}`}
          account={grouped}
          isOpen={group.isOpen}
          onClose={group.close}
        />
      )}
      {closed && (
        <CloseAccountDialog
          key={`close ${closing.key}`}
          account={closed}
          isOpen={closing.isOpen}
          onClose={closing.close}
        />
      )}
    </>
  );
}
