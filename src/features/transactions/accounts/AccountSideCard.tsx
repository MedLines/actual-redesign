import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { accountBranches } from './accountBranches';
import { AccountListItem } from './AccountListItem';
import { useRecentBalances } from './useRecentBalances';

import {
  type Account,
  useAccountGroups,
  useDevicePreferences,
  usePreferenceActions,
} from '@/data';
import {
  Amount,
  Icon,
  Inline,
  ItemList,
  ListItem,
  Text,
  TextLink,
  theme,
} from '@/design-system';
import { sum } from '@/lib/money';
import { paths } from '@/navigation';

type AccountSideCardProps = {
  side: 'onbudget' | 'offbudget';
  accounts: readonly Account[];
  balanceOf: (accountId: string) => number;
};

const titleClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[8],
});

/** The accounts on the budget, or the ones off it. Groups fold, the same as in the sidebar. */
export function AccountSideCard({
  side,
  accounts,
  balanceOf,
}: AccountSideCardProps) {
  const { t } = useTranslation();
  const recentBalances = useRecentBalances();
  const { data: groups } = useAccountGroups();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const openState = preferences?.['sidebar.accountsOpenState'] ?? {};
  const totalOf = (some: readonly Account[]) =>
    sum(some.map(({ id }) => balanceOf(id)));
  if (accounts.length === 0) return null;

  const name = side === 'onbudget' ? t('On budget') : t('Off budget');
  return (
    <ItemList
      isCard
      label={name}
      title={
        <span className={titleClass}>
          <TextLink look="plain" href={paths.account(side)}>
            <Inline as="span" gap={4}>
              <Text size="title" weight="medium">
                {name}
              </Text>
              <Icon name="chevron-right" size={16} />
            </Inline>
          </TextLink>
          <Amount value={totalOf(accounts)} />
        </span>
      }
    >
      {accountBranches(accounts, groups ?? []).flatMap(
        ({ group, accounts: members }) => {
          const items = members.map(account => (
            <AccountListItem
              key={account.id}
              account={account}
              balance={balanceOf(account.id)}
              recent={recentBalances.get(account.id)}
              isNested={group !== undefined}
            />
          ));
          if (!group) return items;
          const key = `group-${group.id}-${side}`;
          const isOpen = openState[key] ?? true;
          return [
            <ListItem
              key={key}
              name={
                <Inline as="span" gap={4}>
                  <Text weight="medium">{group.name}</Text>
                  <Icon
                    name={isOpen ? 'chevron-down' : 'chevron-right'}
                    size={16}
                  />
                </Inline>
              }
              amount={totalOf(members)}
              amountTone="negative"
              onPress={() =>
                void setDevicePreferences({
                  'sidebar.accountsOpenState': { ...openState, [key]: !isOpen },
                })
              }
            />,
            ...(isOpen ? items : []),
          ];
        },
      )}
    </ItemList>
  );
}
