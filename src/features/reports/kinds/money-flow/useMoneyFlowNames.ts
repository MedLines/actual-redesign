import { useTranslation } from 'react-i18next';

import type { MoneyFlowNodeKind } from '@/data';

/** The words for a part of the flow that has no name of its own. */
export function useMoneyFlowNames(): (
  kind: MoneyFlowNodeKind,
  name: string | null,
) => string {
  const { t } = useTranslation();
  const names: Record<MoneyFlowNodeKind, string> = {
    source: t('Income'),
    'from-before': t('From before'),
    'from-savings': t('From savings'),
    overbudgeted: t('Overbudgeted'),
    available: t('Came in'),
    'category-group': t('No group'),
    category: t('No category'),
    other: t('Smaller ones'),
    uncategorized: t('No category'),
    kept: t('Kept'),
    'to-budget': t('To Budget'),
    'for-next-month': t('For next month'),
    'overspent-before': t('Overspent before'),
  };
  return (kind, name) => name ?? names[kind];
}
