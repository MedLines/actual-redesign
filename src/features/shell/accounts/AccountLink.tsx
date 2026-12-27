import { useTranslation } from 'react-i18next';

import { AccountMenuItems } from './AccountMenuItems';
import { needsAttention } from './bankState';

import { type Account, useIsReadOnly } from '@/data';
import { AccountItem, ContextMenu, Markdown } from '@/design-system';
import { useNoteTip } from '@/features/notes';
import { useSyncBanks } from '@/features/sync';
import { paths, useShownPath } from '@/navigation';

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
  const pathname = useShownPath();
  const { isSyncing } = useSyncBanks();
  const note = useNoteTip(`account-${account.id}`);
  const isReadOnly = useIsReadOnly();
  const href = paths.account(account.id);

  const bankState = () => {
    if (account.closed || account.account_sync_source === null)
      return undefined;
    if (isSyncing) return 'syncing';
    return needsAttention(account) ? 'problem' : 'linked';
  };

  const link = (
    <AccountItem
      name={account.name}
      balance={balance}
      level={isNested ? 'nested' : 'account'}
      href={href}
      isCurrent={pathname === href}
      bank={bankState()}
      note={note === null ? undefined : <Markdown>{note}</Markdown>}
    />
  );
  if (isReadOnly) return link;
  return (
    <ContextMenu
      label={t('Options for {{name}}', { name: account.name })}
      items={<AccountMenuItems account={account} />}
    >
      {link}
    </ContextMenu>
  );
}
