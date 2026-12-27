import { useTranslation } from 'react-i18next';

import { useMonthName } from '../../shared/useMonthName';

import type { SpendingReport } from '@/data';

/** The words for the month of a comparison and for what it stands beside. */
export function useSpendingNames(): (report: SpendingReport) => {
  month: string;
  comparedWith: string;
} {
  const { t } = useTranslation();
  const monthName = useMonthName();
  return ({ month, mode, comparedMonths }) => {
    const names = {
      budget: t('Budgeted'),
      average: t('Average'),
      'single-month': monthName(comparedMonths[0] ?? month),
    };
    return { month: monthName(month), comparedWith: names[mode] };
  };
}
