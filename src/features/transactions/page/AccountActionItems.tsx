import { useTranslation } from 'react-i18next';

import { type Account, useAccountActions, useHasBanks } from '@/data';
import { MenuItem } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { useSyncBanks } from '@/features/sync';
import { paths, useDialog } from '@/navigation';

/** What can be done with one account. */
export function AccountActionItems({ account }: { account: Account }) {
  const { t } = useTranslation();
  const { reopenAccount } = useAccountActions();
  const { syncBanks } = useSyncBanks();
  const hasBanks = useHasBanks();
  const showUndoToast = useUndoToast();
  const rename = useDialog('rename-account');
  const group = useDialog('account-group');
  const closing = useDialog('close-account');
  const { id, name, closed, account_sync_source: bank } = account;

  const reopen = async () => {
    await reopenAccount(id);
    showUndoToast(t('{{name}} is open again', { name }));
  };
  return (
    <>
      <MenuItem href={paths.importTransactions(id)}>
        {t('Import a file')}
      </MenuItem>
      {hasBanks &&
        !closed &&
        (bank ? (
          <MenuItem onPress={() => void syncBanks(id)}>
            {t('Sync with the bank')}
          </MenuItem>
        ) : (
          <MenuItem href={paths.banks()}>{t('Link to a bank')}</MenuItem>
        ))}
      {!closed && (
        <MenuItem onPress={() => group.open(id)}>
          {t('Put in a group')}
        </MenuItem>
      )}
      {closed ? (
        <MenuItem onPress={() => void reopen()}>{t('Open it again')}</MenuItem>
      ) : (
        <MenuItem onPress={() => closing.open(id)}>
          {t('Close account')}
        </MenuItem>
      )}
      <MenuItem onPress={() => rename.open(id)}>{t('Rename account')}</MenuItem>
    </>
  );
}
