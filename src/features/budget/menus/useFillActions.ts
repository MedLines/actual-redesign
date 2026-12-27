import { useTranslation } from 'react-i18next';

import type { BudgetAction } from '@/data';
import type { ActionListItem } from '@/design-system';

/** Fills several budgets at once from earlier months. */
export function useFillActions(
  fill: (action: BudgetAction) => void,
): ActionListItem[] {
  const { t } = useTranslation();
  const labels: readonly [BudgetAction, string][] = [
    ['copy-last-month', t("Copy last month's budgets")],
    ['set-3-month-average', t('Set to 3 month average')],
    ['set-6-month-average', t('Set to 6 month average')],
    ['set-12-month-average', t('Set to 12 month average')],
  ];
  return labels.map(([action, label]) => ({
    id: action,
    label,
    onPress: () => fill(action),
  }));
}
