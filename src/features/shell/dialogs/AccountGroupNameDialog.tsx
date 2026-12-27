import { useTranslation } from 'react-i18next';

import { useAccountActions, useAccountGroups } from '@/data';
import { NameDialog, useUndoToast } from '@/features/shared';
import { useFormDialog } from '@/navigation';

/** Adds a group of accounts, or renames the one in the address. */
export function AccountGroupNameDialog() {
  const { t } = useTranslation();
  const { key, isOpen, itemId, close } = useFormDialog('account-group-name');
  const { data: groups = [] } = useAccountGroups();
  const { createAccountGroup, updateAccountGroup } = useAccountActions();
  const undoToast = useUndoToast();
  const group = groups.find(({ id }) => id === itemId);

  const save = async (name: string) => {
    if (group) await updateAccountGroup(group.id, { name });
    else await createAccountGroup({ name });
    undoToast(group ? t('Group renamed') : t('{{name}} added', { name }));
  };
  return (
    <NameDialog
      key={key}
      title={group ? t('Rename group') : t('New account group')}
      savedName={group?.name ?? ''}
      submitLabel={group ? t('Rename') : t('Add group')}
      isOpen={isOpen}
      onSave={save}
      onClose={close}
    />
  );
}
