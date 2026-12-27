import { useTranslation } from 'react-i18next';

import { ConfirmSyncDialog } from './ConfirmSyncDialog';
import { EncryptionDialogs } from './EncryptionDialogs';

import { useServerActions } from '@/data';
import { useDialog } from '@/navigation';

/** What syncing and encryption ask, from the banner and from the settings. */
export function SyncDialogs() {
  const { t } = useTranslation();
  const { resetSync, revertToServer } = useServerActions();
  const reset = useDialog('reset-sync');
  const revert = useDialog('revert-to-server');
  return (
    <>
      <EncryptionDialogs />
      <ConfirmSyncDialog
        title={t('Reset sync?')}
        confirmLabel={t('Reset sync')}
        doneText={t('Sync is reset')}
        isOpen={reset.isOpen}
        onConfirm={resetSync}
        onClose={reset.close}
      >
        {t(
          'The budget on this device replaces the one on the server. Changes that other devices did not sync are lost.',
        )}
      </ConfirmSyncDialog>
      <ConfirmSyncDialog
        title={t('Take the budget from the server?')}
        confirmLabel={t('Replace this budget')}
        doneText={t('This is the budget from the server now')}
        isOpen={revert.isOpen}
        onConfirm={revertToServer}
        onClose={revert.close}
      >
        {t(
          'It replaces the budget on this device. Changes that you made here and did not sync are lost.',
        )}
      </ConfirmSyncDialog>
    </>
  );
}
