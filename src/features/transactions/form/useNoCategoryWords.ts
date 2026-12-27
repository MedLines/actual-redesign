import { useTranslation } from 'react-i18next';

import type { CategoryKind } from '../shared/useTransactionNames';

/** What is said where a transaction cannot have a category. */
export function useNoCategoryWords(): Record<
  Exclude<CategoryKind, 'category'>,
  string
> {
  const { t } = useTranslation();
  return {
    split: t('Split'),
    transfer: t('Transfer'),
    offBudget: t('Off budget'),
  };
}
