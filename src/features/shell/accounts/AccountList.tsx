import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AccountBranchItems } from './AccountBranchItems';
import { AccountListMenuItems } from './AccountListMenuItems';
import { AccountSearch } from './AccountSearch';
import { ClosedAccounts } from './ClosedAccounts';
import { useAccountSideNames } from './useAccountSideNames';
import { useAccountTree } from './useAccountTree';
import { useOpenBranches } from './useOpenBranches';

import { useIsReadOnly, useUncategorizedCount } from '@/data';
import {
  AccountItem,
  ContextMenu,
  NavItem,
  SearchField,
  SkeletonRows,
} from '@/design-system';
import { paths, useDialog, useShownPath } from '@/navigation';

/** From here on, finding an account by its name is quicker than looking. */
const MANY_ACCOUNTS = 12;

/** Every account with its balance, on and off budget, in groups. */
export function AccountList() {
  const { t } = useTranslation();
  const pathname = useShownPath();
  const { tree, accounts, balanceOf } = useAccountTree();
  const { data: uncategorized = 0 } = useUncategorizedCount();
  const { isOpen, setOpen, toggle } = useOpenBranches();
  const sideNames = useAccountSideNames();
  const addAccount = useDialog('add-account');
  const isReadOnly = useIsReadOnly();
  const [search, setSearch] = useState('');
  if (!tree) return <SkeletonRows label={t('Loading the accounts')} />;

  const keyOf = (side: string, groupId?: string) =>
    groupId ? `group-${groupId}-${side}` : side;
  const branchKeys = tree.sides.flatMap(({ side, branches }) =>
    branches.flatMap(({ group }) => (group ? [keyOf(side, group.id)] : [])),
  );
  const allKeys = [...tree.sides.map(({ side }) => side), ...branchKeys];
  const isCurrent = (href: string) => pathname === href;

  return (
    <>
      <ContextMenu
        label={t('Options for the accounts')}
        items={
          <AccountListMenuItems
            isAllOpen={allKeys.every(isOpen)}
            onOpenAll={open => void setOpen(allKeys, open)}
          />
        }
      >
        <AccountItem
          name={t('Accounts')}
          level="total"
          balance={tree.total}
          href={paths.allTransactions()}
          isCurrent={isCurrent(paths.allTransactions())}
        />
      </ContextMenu>
      {uncategorized > 0 && (
        <AccountItem
          name={t('Uncategorized')}
          count={uncategorized}
          href={paths.account('uncategorized')}
          isCurrent={isCurrent(paths.account('uncategorized'))}
        />
      )}
      {accounts.length >= MANY_ACCOUNTS && (
        <SearchField
          label={t('Find an account')}
          look="card"
          value={search}
          onChange={setSearch}
        />
      )}
      {search.trim() ? (
        <AccountSearch text={search} />
      ) : (
        <>
          {tree.sides.map(({ side, balance, branches }) => (
            <section key={side} aria-label={sideNames[side]}>
              <AccountItem
                name={sideNames[side]}
                level="section"
                balance={balance}
                href={paths.account(side)}
                isCurrent={isCurrent(paths.account(side))}
                isOpen={isOpen(side)}
                onToggle={() => void toggle(side)}
              />
              {isOpen(side) &&
                branches.map(branch => {
                  const key = keyOf(side, branch.group?.id);
                  return (
                    <AccountBranchItems
                      key={key}
                      branch={branch}
                      side={side}
                      isOpen={isOpen(key)}
                      onToggle={() => void toggle(key)}
                    />
                  );
                })}
            </section>
          ))}
          <ClosedAccounts accounts={tree.closed} balanceOf={balanceOf} />
        </>
      )}
      {!isReadOnly && (
        <NavItem icon="plus" onPress={() => addAccount.open()}>
          {t('Add account')}
        </NavItem>
      )}
    </>
  );
}
