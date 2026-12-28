import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import {
  type BudgetFile,
  BudgetSourceError,
  useFileActions,
  usePending,
  useTakeOver,
} from '@/data';
import { toast } from '@/design-system';
import { paths, useDialog } from '@/navigation';

/** Opens a budget. One that is only on the server is downloaded first. */
export function useOpenFile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { loadBudget, downloadBudget } = useFileActions();
  const takeOver = useTakeOver();
  const password = useDialog('budget-password');

  const problem = (name: string) =>
    toast({
      kind: 'problem',
      text: t('{{name}} would not open. Nothing has changed.', { name }),
    });
  const moveHere = async (id: string, name: string) => {
    try {
      await takeOver(id);
      void navigate(paths.budget());
    } catch (error) {
      const isAsleep =
        error instanceof BudgetSourceError &&
        error.code === 'tab-not-answering';
      if (!isAsleep) {
        problem(name);
        return;
      }
      toast({
        kind: 'problem',
        text: t(
          'The tab with {{name}} did not answer. Close that tab, then open it here.',
          { name },
        ),
      });
    }
  };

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
      const isElsewhere =
        error instanceof BudgetSourceError && error.code === 'budget-in-use';
      if (isElsewhere && id) {
        toast({
          kind: 'problem',
          text: t('{{name}} is open in another tab.', { name }),
          action: {
            label: t('Use it here'),
            onPress: () => void moveHere(id, name),
          },
        });
        return;
      }
      problem(name);
    }
  });
}
