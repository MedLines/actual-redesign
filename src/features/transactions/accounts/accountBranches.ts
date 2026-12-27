import type { Account, AccountGroup } from '@/data';
import { groupBy } from '@/lib/collections';

export type AccountBranch = {
  /** Missing for the accounts without a group. */
  group?: AccountGroup;
  accounts: readonly Account[];
};

/** Accounts by their group: the ones without a group first, then the groups in their own order. */
export function accountBranches(
  accounts: readonly Account[],
  groups: readonly AccountGroup[],
): AccountBranch[] {
  const byGroup = groupBy(accounts, account => account.account_group_id);
  const inGroups = groups.map(group => ({
    group,
    accounts: byGroup.get(group.id) ?? [],
  }));
  return [{ accounts: byGroup.get(null) ?? [] }, ...inGroups].filter(
    branch => branch.accounts.length > 0,
  );
}
