import type { FlowGroup, FlowPart } from './moneyFlowParts';

import type { MoneyFlowAccount } from '@/data';
import type { IconName } from '@/design-system';

type Naming = {
  /** The words for spending without a category. */
  noCategory: string;
  iconOf: (groupId: string) => IconName | undefined;
};

/** Every account with the category groups its money went to. */
export function accountFlowParts(
  accounts: readonly MoneyFlowAccount[],
  { noCategory, iconOf }: Naming,
): FlowGroup[] {
  return accounts
    .filter(({ amount }) => amount > 0)
    .map(account => {
      const isAccount = {
        field: 'account',
        op: 'is',
        value: account.id,
      } as const;
      return {
        id: account.id,
        label: account.name,
        value: account.amount,
        hue: 'sky',
        conditions: [isAccount],
        parts: account.groups.map(({ id, name, amount }): FlowPart => ({
          id: `${account.id}/${id}`,
          label: name ?? noCategory,
          value: amount,
          icon: iconOf(id),
          conditions: [
            isAccount,
            name === null
              ? { field: 'category', op: 'is', value: null }
              : { field: 'category_group', op: 'is', value: id },
          ],
        })),
      };
    });
}
