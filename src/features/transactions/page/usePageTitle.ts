import { useTranslation } from 'react-i18next';

import type { AccountView } from './accountView';

import type { Account, TransactionScope } from '@/data';

export function usePageTitle(
  { accountId, scope }: AccountView,
  account: Account | undefined,
): string {
  const { t } = useTranslation();
  const names: Record<TransactionScope, string> = {
    all: t('All accounts'),
    'on-budget': t('On budget'),
    'off-budget': t('Off budget'),
    closed: t('Closed accounts'),
    uncategorized: t('Uncategorized'),
  };
  return accountId === undefined ? names[scope] : (account?.name ?? '');
}
