import { useTranslation } from 'react-i18next';

import { type Account, useAccounts } from '@/data';

export type BankGroup = {
  id: 'linked' | 'not-linked';
  title: string;
  accounts: Account[];
};

/** The open accounts, by whether they have a bank. `undefined` while they load. */
export function useBankGroups(): BankGroup[] | undefined {
  const { t } = useTranslation();
  const { data: accounts } = useAccounts();
  const open = accounts?.filter(({ closed }) => !closed);
  if (!open) return undefined;
  const groups: BankGroup[] = [
    {
      id: 'linked',
      title: t('Linked'),
      accounts: open.filter(account => account.account_sync_source),
    },
    {
      id: 'not-linked',
      title: t('Not linked'),
      accounts: open.filter(account => !account.account_sync_source),
    },
  ];
  return groups.filter(group => group.accounts.length > 0);
}
