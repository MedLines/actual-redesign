import { useProviderGuides } from '../useProviderGuides';

import type { Account } from '@/data';
import { CategoryIcon } from '@/design-system';

type BankMarkProps = {
  account: Account;
  size: 26 | 30;
};

/** The first letter of the bank, or a bank in gray for an account without one. */
export function BankMark({ account, size }: BankMarkProps) {
  const guides = useProviderGuides();
  if (!account.account_sync_source) {
    return <CategoryIcon hue="gray" icon="bank" size={size} />;
  }
  return (
    <CategoryIcon
      hue={guides[account.account_sync_source].hue}
      name={account.bankName ?? account.name}
      size={size}
    />
  );
}
