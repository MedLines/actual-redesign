import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useCurrentBudget, useFileActions, useReturnToSample } from '@/data';
import { toast } from '@/design-system';
import { paths } from '@/navigation';

/** Does not ask which budget is open, so it also works when none would open. */
export function useOpenSample() {
  const navigate = useNavigate();
  const returnToSample = useReturnToSample();
  return async () => {
    await returnToSample?.();
    // What was open belongs to the budget that is left.
    void navigate(paths.budget());
  };
}

/** The two ways out of a budget that came from Actual. */
export function useReadOnlyExits() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: budget } = useCurrentBudget();
  const { deleteBudget } = useFileActions();
  const openSample = useOpenSample();

  return {
    openSample,
    removeBudget: async () => {
      if (!budget) return;
      await deleteBudget(budget, 'device');
      void navigate(paths.budget());
      toast({
        text: t('{{name}} is no longer in this browser', { name: budget.name }),
      });
    },
  };
}
