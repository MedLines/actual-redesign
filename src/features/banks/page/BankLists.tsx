import { useTranslation } from 'react-i18next';

import { useBankProblem } from '../useBankProblem';
import { useLastSync } from '../useLastSync';

import { BankButton } from './BankButton';
import { BankMark } from './BankMark';
import { BankState } from './BankState';
import type { BankGroup } from './useBankGroups';

import type { Account } from '@/data';
import { Card, CardHeader, ItemList, ListItem } from '@/design-system';
import { useSyncBanks } from '@/features/sync';

/** The same accounts as in `BankTable`, for a phone. */
export function BankLists({ groups }: { groups: readonly BankGroup[] }) {
  const { t } = useTranslation();
  const lastSync = useLastSync();
  const problemOf = useBankProblem();
  const { isSyncingAccount } = useSyncBanks();
  const detail = (account: Account) => {
    if (!account.account_sync_source) return t('Not linked');
    if (problemOf(account) || isSyncingAccount(account.id)) {
      return <BankState account={account} />;
    }
    return t('Synced {{time}}', { time: lastSync(account.last_sync) });
  };
  return (
    <>
      {groups.map(({ id, title, accounts }) => (
        <Card key={id} inset="list">
          <CardHeader title={title} />
          <ItemList label={title}>
            {accounts.map(account => (
              <ListItem
                key={account.id}
                picture={<BankMark account={account} size={30} />}
                name={account.name}
                detail={detail(account)}
                end={<BankButton account={account} />}
              />
            ))}
          </ItemList>
        </Card>
      ))}
    </>
  );
}
