import { useTranslation } from 'react-i18next';

import type { AccountDialogProps } from './AccountDialogProps';

import { useAccountActions } from '@/data';
import { NameDialog, useUndoToast } from '@/features/shared';

export function RenameAccountDialog({
  account,
  isOpen,
  onClose,
}: AccountDialogProps) {
  const { t } = useTranslation();
  const { updateAccount } = useAccountActions();
  const showUndoToast = useUndoToast();
  return (
    <NameDialog
      title={t('Rename account')}
      savedName={account.name}
      submitLabel={t('Save')}
      isOpen={isOpen}
      onSave={async name => {
        await updateAccount(account.id, { name });
        showUndoToast(t('Renamed to {{name}}', { name }));
      }}
      onClose={onClose}
    />
  );
}
