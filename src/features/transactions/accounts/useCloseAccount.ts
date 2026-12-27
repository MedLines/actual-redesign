import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';

import type { AccountDialogProps } from './AccountDialogProps';

import { useAccountActions, usePending } from '@/data';
import { useUndoToast } from '@/features/shared';
import { useAfterClose, paths } from '@/navigation';

/** Closes or deletes an account, and leaves its page when that was open. */
export function useCloseAccount({
  account: { id, name },
  isOpen,
  onClose,
}: AccountDialogProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { closeAccount, deleteAccount } = useAccountActions();
  const showUndoToast = useUndoToast();
  const afterClose = useAfterClose(isOpen);

  const leave = (text: string) => {
    if (pathname === paths.account(id)) {
      afterClose(() => void navigate(paths.allTransactions()));
    }
    onClose();
    showUndoToast(text);
  };
  const closing = usePending(
    async (targetId: string | undefined, categoryId: string | undefined) => {
      await closeAccount(id, targetId, categoryId);
      leave(t('{{name}} is closed', { name }));
    },
  );
  const deleting = usePending(async () => {
    await deleteAccount(id);
    leave(t('{{name}} is deleted', { name }));
  });
  return {
    close: closing.run,
    remove: deleting.run,
    isPending: closing.isPending || deleting.isPending,
    error: closing.error ?? deleting.error,
  };
}
