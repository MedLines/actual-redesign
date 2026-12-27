import { useTranslation } from 'react-i18next';

import type { PickGroup } from './PickDialog';

import { useAccounts } from '@/data';

/** The accounts to pick from, as they stand in the sidebar. */
export function useAccountPickGroups(): PickGroup[] {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const toItem = ({ id, name }: { id: string; name: string }) => ({
    id,
    label: name,
  });
  return [
    {
      id: 'on-budget',
      label: t('On budget'),
      items: accounts
        .filter(({ closed, offbudget }) => !closed && !offbudget)
        .map(toItem),
    },
    {
      id: 'off-budget',
      label: t('Off budget'),
      items: accounts
        .filter(({ closed, offbudget }) => !closed && offbudget)
        .map(toItem),
    },
    {
      id: 'closed',
      label: t('Closed'),
      items: accounts.filter(({ closed }) => closed).map(toItem),
    },
  ].filter(({ items }) => items.length > 0);
}
