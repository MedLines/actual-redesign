import type { Account, AccountGroup, AccountTotals } from '@/data';

export type AccountSide = 'onbudget' | 'offbudget';

/** Accounts under one group, or the ones without a group. */
export type AccountBranch = {
  group: AccountGroup | null;
  accounts: Account[];
  balance: number;
};

export type AccountTree = {
  total: number;
  sides: { side: AccountSide; balance: number; branches: AccountBranch[] }[];
  closed: Account[];
};

type AccountTreeOptions = {
  accounts: readonly Account[];
  groups: readonly AccountGroup[];
  balances: ReadonlyMap<string, AccountTotals>;
};

/** Accounts the way the sidebar shows them. A group can be on both sides. */
export function buildAccountTree({
  accounts,
  groups,
  balances,
}: AccountTreeOptions): AccountTree {
  const balanceOf = (list: readonly Account[]) =>
    list.reduce((sum, { id }) => sum + (balances.get(id)?.balance ?? 0), 0);
  const isEmpty = ({ id }: AccountGroup) =>
    !accounts.some(
      account => !account.closed && account.account_group_id === id,
    );

  const sideOf = (side: AccountSide) => {
    const isOffBudget = side === 'offbudget';
    const members = accounts.filter(
      ({ closed, offbudget }) => !closed && offbudget === isOffBudget,
    );
    const branch = (group: AccountGroup | null): AccountBranch => {
      const inGroup = members.filter(
        ({ account_group_id }) => account_group_id === (group?.id ?? null),
      );
      return { group, accounts: inGroup, balance: balanceOf(inGroup) };
    };
    const branches = [branch(null), ...groups.map(branch)].filter(
      ({ group, accounts: inGroup }) =>
        inGroup.length > 0 || (group && !isOffBudget && isEmpty(group)),
    );
    return { side, balance: balanceOf(members), branches };
  };

  return {
    total: balanceOf(accounts),
    sides: [sideOf('onbudget'), sideOf('offbudget')].filter(
      ({ branches }) => branches.length > 0,
    ),
    closed: accounts.filter(({ closed }) => closed),
  };
}

/** Keeps the accounts whose name, or the name of their group, has the text. */
export function searchAccounts(
  { accounts, groups }: Pick<AccountTreeOptions, 'accounts' | 'groups'>,
  text: string,
): Account[] {
  const wanted = text.trim().toLowerCase();
  return accounts.filter(({ name, account_group_id }) => {
    const group = groups.find(({ id }) => id === account_group_id);
    return `${group?.name ?? ''} ${name}`.toLowerCase().includes(wanted);
  });
}
