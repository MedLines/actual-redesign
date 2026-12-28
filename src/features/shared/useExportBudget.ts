import { useTranslation } from 'react-i18next';

import { saveFile } from './saveFile';

import {
  BudgetSourceError,
  useCurrentBudget,
  useDates,
  useFileActions,
  usePending,
} from '@/data';
import { toast } from '@/design-system';

/** Puts the open budget with the downloads, as one file. */
export function useExportBudget() {
  const { t } = useTranslation();
  const { today } = useDates();
  const { data: budget } = useCurrentBudget();
  const { exportBudget } = useFileActions();
  const { run, isPending } = usePending(exportBudget);
  return {
    isPending,
    /** Whether it worked. A toast says so either way. */
    exportBudget: async (): Promise<boolean> => {
      try {
        const bytes = await run();
        saveFile(`${today}-${budget?.name ?? t('Budget')}.zip`, bytes);
        toast({ text: t('The budget is with your downloads') });
        return true;
      } catch (error) {
        const isLost =
          error instanceof BudgetSourceError && error.code === 'not-saved';
        toast({
          kind: 'problem',
          text: isLost
            ? t(
                'Nothing is exported, as your last changes were not saved. Try them again first.',
              )
            : t('The export did not work. Try again.'),
        });
        return false;
      }
    },
  };
}
