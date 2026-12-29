import { useTranslation } from 'react-i18next';

import type { BudgetView } from './budgetViews';

type ViewWords = {
  name: string;
  /** When no category belongs to it. */
  empty: string;
};

export function useViewNames(month: string): Record<BudgetView, ViewWords> {
  const { t } = useTranslation();
  return {
    overspent: {
      name: t('Overspent'),
      empty: t('Nothing is overspent in {{month}}.', { month }),
    },
    low: {
      name: t('Running low'),
      empty: t('No category is running low in {{month}}.', { month }),
    },
    left: {
      name: t('Money left'),
      empty: t('No category has money left in {{month}}.', { month }),
    },
    unbudgeted: {
      name: t('Nothing budgeted'),
      empty: t('Every category has a budget in {{month}}.', { month }),
    },
  };
}
