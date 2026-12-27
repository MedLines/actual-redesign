import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import {
  type BudgetFile,
  BudgetSourceError,
  useFileActions,
  usePending,
} from '@/data';
import { toast } from '@/design-system';
import { paths, useDialog } from '@/navigation';

/** Opens a budget. One that is only on the server is downloaded first. */
export function useOpenFile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { loadBudget, downloadBudget } = useFileActions();
  const password = useDialog('budget-password');

  return usePending(async ({ id, cloudFileId, name }: BudgetFile) => {
    try {
      if (id) await loadBudget(id);
      else if (cloudFileId) await downloadBudget(cloudFileId);
      void navigate(paths.budget());
    } catch (error) {
      const isLocked =
        error instanceof BudgetSourceError &&
        error.code === 'encryption-locked';
      if (isLocked && cloudFileId) {
        password.open(cloudFileId);
        return;
      }
      toast({
        kind: 'problem',
        text: t('{{name}} would not open. Nothing has changed.', { name }),
      });
    }
  });
}
