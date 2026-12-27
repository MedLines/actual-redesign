import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '../ConfirmDialog';

import { type Account, useBankActions } from '@/data';
import { useUndoToast } from '@/features/shared';

type UnlinkDialogProps = {
  account: Account;
  isOpen: boolean;
  onClose: () => void;
};

export function UnlinkDialog({
  account: { id, name },
  isOpen,
  onClose,
}: UnlinkDialogProps) {
  const { t } = useTranslation();
  const { unlinkAccount } = useBankActions();
  const undoToast = useUndoToast();
  return (
    <ConfirmDialog
      title={t('Unlink {{name}}?', { name })}
      explanation={t('Its transactions stay. New ones stop coming in.')}
      confirmLabel={t('Unlink')}
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={async () => {
        await unlinkAccount(id);
        undoToast(t('{{name}} is not linked any more', { name }));
      }}
    />
  );
}
