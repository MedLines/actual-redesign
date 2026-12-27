import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { AccountMenuItems } from './AccountMenuItems';
import { needsAttention } from './bankState';

import type { Account } from '@/data';
import { AccountItem, ContextMenu, Markdown } from '@/design-system';
import { useNoteTip } from '@/features/notes';
import { useSyncBanks } from '@/features/sync';
import { paths } from '@/navigation';

type AccountLinkProps = {
  account: Account;
  balance: number;
  isNested?: boolean;
};

export function AccountLink({
  account,
  balance,
  isNested = false,
}: AccountLinkProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { isSyncing } = useSyncBanks();
  const note = useNoteTip(`account-${account.id}`);
  const href = paths.account(account.id);

  const bankState = () => {
    if (account.closed || account.account_sync_source === null)
      return undefined;
    if (isSyncing) return 'syncing';
    return needsAttention(account) ? 'problem' : 'linked';
  };

  return (
    <ContextMenu
      label={t('Options for {{name}}', { name: account.name })}
      items={<AccountMenuItems account={account} />}
    >
      <AccountItem
        name={account.name}
        balance={balance}
        level={isNested ? 'nested' : 'account'}
        href={href}
        isCurrent={pathname === href}
        bank={bankState()}
        note={note === null ? undefined : <Markdown>{note}</Markdown>}
      />
    </ContextMenu>
  );
}
