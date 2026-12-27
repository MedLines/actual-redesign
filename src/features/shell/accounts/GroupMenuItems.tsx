import { useTranslation } from 'react-i18next';

import { type AccountGroup, useAccountActions } from '@/data';
import { MenuDivider, MenuItem } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { useDialog } from '@/navigation';

/** What a right click on a group of accounts offers. */
export function GroupMenuItems({ group }: { group: AccountGroup }) {
  const { t } = useTranslation();
  const { deleteAccountGroup } = useAccountActions();
  const undoToast = useUndoToast();
  const addAccount = useDialog('add-account');
  const groupName = useDialog('account-group-name');

  const remove = async () => {
    await deleteAccountGroup(group.id);
    undoToast(
      t('{{name}} is deleted. Its accounts stay.', { name: group.name }),
    );
  };

  return (
    <>
      <MenuItem icon="plus" onPress={() => addAccount.open(group.id)}>
        {t('Add account')}
      </MenuItem>
      <MenuItem icon="pencil" onPress={() => groupName.open(group.id)}>
        {t('Rename group')}
      </MenuItem>
      <MenuDivider />
      <MenuItem icon="trash" onPress={() => void remove()}>
        {t('Delete group')}
      </MenuItem>
    </>
  );
}
