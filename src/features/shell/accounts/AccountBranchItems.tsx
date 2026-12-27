import { useTranslation } from 'react-i18next';

import { AccountLink } from './AccountLink';
import type { AccountBranch, AccountSide } from './accountTree';
import { GroupMenuItems } from './GroupMenuItems';
import { useAccountTree } from './useAccountTree';
import { useMoveAccount } from './useMoveAccount';

import { type Account, useIsReadOnly } from '@/data';
import { AccountItem, ContextMenu, MovableRow } from '@/design-system';

type AccountBranchItemsProps = {
  branch: AccountBranch;
  side: AccountSide;
  isOpen: boolean;
  onToggle: () => void;
};

/** The accounts of one group under its name, or the ones without a group. */
export function AccountBranchItems({
  branch: { group, accounts: inGroup, balance },
  side,
  isOpen,
  onToggle,
}: AccountBranchItemsProps) {
  const { t } = useTranslation();
  const { accounts, balanceOf } = useAccountTree();
  const move = useMoveAccount(accounts);
  const isReadOnly = useIsReadOnly();
  const head = group && (
    <AccountItem
      name={group.name}
      balance={balance}
      isOpen={isOpen}
      onToggle={onToggle}
    />
  );
  const linkTo = (account: Account) => (
    <AccountLink
      key={account.id}
      account={account}
      balance={balanceOf(account.id)}
      isNested={group !== null}
    />
  );
  const isShown = isOpen || !group;
  if (isReadOnly) {
    return (
      <>
        {head}
        {isShown && inGroup.map(linkTo)}
      </>
    );
  }
  return (
    <>
      {group && (
        <ContextMenu
          label={t('Options for {{name}}', { name: group.name })}
          items={<GroupMenuItems group={group} />}
        >
          {head}
        </ContextMenu>
      )}
      {isShown &&
        inGroup.map(account => (
          <MovableRow
            key={account.id}
            group={`accounts-${side}`}
            id={account.id}
            label={account.name}
            onMove={(...moved) => void move(...moved)}
          >
            {linkTo(account)}
          </MovableRow>
        ))}
    </>
  );
}
