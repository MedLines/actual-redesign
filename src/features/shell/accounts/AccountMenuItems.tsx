import { useTranslation } from 'react-i18next';

import { type Account, useAccountActions } from '@/data';
import { MenuDivider, MenuItem } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { useSyncBanks } from '@/features/sync';
import { useDialog } from '@/navigation';

/** What a right click on an account offers. */
export function AccountMenuItems({ account }: { account: Account }) {
  const { t } = useTranslation();
  const { reopenAccount } = useAccountActions();
  const undoToast = useUndoToast();
  const { syncBanks } = useSyncBanks();
  const note = useDialog('note');
  const rename = useDialog('rename-account');
  const group = useDialog('account-group');
  const close = useDialog('close-account');

  const reopen = async () => {
    await reopenAccount(account.id);
    undoToast(t('{{name}} is open again', { name: account.name }));
  };

  return (
    <>
      <MenuItem icon="pencil" onPress={() => rename.open(account.id)}>
        {t('Rename')}
      </MenuItem>
      <MenuItem icon="note" onPress={() => note.open(`account-${account.id}`)}>
        {t('Note')}
      </MenuItem>
      {!account.closed && (
        <MenuItem icon="folder" onPress={() => group.open(account.id)}>
          {t('Put in a group')}
        </MenuItem>
      )}
      {!account.closed && account.account_sync_source !== null && (
        <MenuItem icon="sync" onPress={() => void syncBanks(account.id)}>
          {t('Sync with the bank')}
        </MenuItem>
      )}
      <MenuDivider />
      {account.closed ? (
        <MenuItem icon="undo" onPress={() => void reopen()}>
          {t('Open it again')}
        </MenuItem>
      ) : (
        <MenuItem icon="close" onPress={() => close.open(account.id)}>
          {t('Close account')}
        </MenuItem>
      )}
    </>
  );
}
