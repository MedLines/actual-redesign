import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AccountListItem } from './AccountListItem';

import type { Account } from '@/data';
import { ItemList, ListItem } from '@/design-system';

type ClosedAccountsCardProps = {
  accounts: readonly Account[];
  balanceOf: (accountId: string) => number;
};

/** Out of the way until someone asks for them. */
export function ClosedAccountsCard({
  accounts,
  balanceOf,
}: ClosedAccountsCardProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  if (accounts.length === 0) return null;
  return (
    <ItemList isCard label={t('Closed accounts')}>
      <ListItem
        name={
          isOpen
            ? t('Hide closed accounts')
            : t('{{count}} closed', { count: accounts.length })
        }
        onPress={() => setIsOpen(!isOpen)}
      />
      {isOpen &&
        accounts.map(account => (
          <AccountListItem
            key={account.id}
            account={account}
            balance={balanceOf(account.id)}
          />
        ))}
    </ItemList>
  );
}
