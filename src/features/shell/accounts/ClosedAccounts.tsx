import { useTranslation } from 'react-i18next';

import { AccountLink } from './AccountLink';

import {
  type Account,
  useDevicePreferences,
  usePreferenceActions,
} from '@/data';
import { AccountItem } from '@/design-system';

type ClosedAccountsProps = {
  accounts: readonly Account[];
  balanceOf: (accountId: string) => number;
};

export function ClosedAccounts({ accounts, balanceOf }: ClosedAccountsProps) {
  const { t } = useTranslation();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const isOpen = preferences?.['ui.showClosedAccounts'] ?? false;
  if (accounts.length === 0) return null;
  return (
    <>
      <AccountItem
        name={t('{{count}} closed', { count: accounts.length })}
        level="section"
        isOpen={isOpen}
        onToggle={() =>
          void setDevicePreferences({ 'ui.showClosedAccounts': !isOpen })
        }
      />
      {isOpen &&
        accounts.map(account => (
          <AccountLink
            key={account.id}
            account={account}
            balance={balanceOf(account.id)}
          />
        ))}
    </>
  );
}
