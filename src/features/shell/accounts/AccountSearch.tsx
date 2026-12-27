import { useTranslation } from 'react-i18next';

import { AccountLink } from './AccountLink';
import { searchAccounts } from './accountTree';
import { useAccountTree } from './useAccountTree';

import { Text } from '@/design-system';

/** The accounts whose name has the text, closed ones too. */
export function AccountSearch({ text }: { text: string }) {
  const { t } = useTranslation();
  const { accounts, groups, balanceOf } = useAccountTree();
  const found = searchAccounts({ accounts, groups }, text);
  if (found.length === 0) {
    return <Text tone="soft">{t('No account has this name')}</Text>;
  }
  return found.map(account => (
    <AccountLink
      key={account.id}
      account={account}
      balance={balanceOf(account.id)}
    />
  ));
}
