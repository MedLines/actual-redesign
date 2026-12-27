import { useTranslation } from 'react-i18next';

import { useLastSync } from '../useLastSync';

import { BankButton } from './BankButton';
import { BankMark } from './BankMark';
import { BankState } from './BankState';
import type { BankGroup } from './useBankGroups';

import {
  Card,
  Table,
  type TableColumn,
  TableGroupHeader,
  TableRow,
  Text,
} from '@/design-system';

/** The accounts with a bank and the ones without. */
export function BankTable({ groups }: { groups: readonly BankGroup[] }) {
  const { t } = useTranslation();
  const lastSync = useLastSync();
  const columns: TableColumn[] = [
    { id: 'picture', label: '', width: 'picture' },
    { id: 'name', label: t('Account'), width: 'wide' },
    { id: 'bank', label: t('Bank'), width: 'text' },
    { id: 'state', label: t('State'), width: 'amountOf' },
    { id: 'time', label: t('Last sync'), width: 'number' },
    { id: 'action', label: '', width: 'amountWide', align: 'end' },
  ];
  return (
    <Table label={t('Bank sync')} columns={columns} rows="large">
      {groups.map(({ id, title, accounts }, index) => (
        <Card key={id} inset="list" isStretched={index === groups.length - 1}>
          <TableGroupHeader
            title={title}
            cells={{
              action: (
                <Text size="title" weight="medium">
                  {accounts.length}
                </Text>
              ),
            }}
          />
          {accounts.map(account => (
            <TableRow
              key={account.id}
              cells={{
                picture: <BankMark account={account} size={26} />,
                name: account.name,
                bank: (
                  <Text size="small" tone="mid" wrap="truncate">
                    {account.bankName}
                  </Text>
                ),
                state: account.account_sync_source && (
                  <BankState account={account} />
                ),
                time: (
                  <Text size="small" tone="mid" wrap="none">
                    {lastSync(account.last_sync)}
                  </Text>
                ),
                action: <BankButton account={account} />,
              }}
            />
          ))}
        </Card>
      ))}
    </Table>
  );
}
