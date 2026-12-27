import { useTranslation } from 'react-i18next';

import { type Transaction, useAccounts } from '@/data';
import { Heading, Stack, Table, TableRow, Text } from '@/design-system';
import { PaidAmount, useDayCellText } from '@/features/shared';

const MOST_SHOWN = 10;

type LatestPaymentsProps = {
  transactions: readonly Transaction[];
};

export function LatestPayments({ transactions }: LatestPaymentsProps) {
  const { t } = useTranslation();
  const dayText = useDayCellText();
  const { data: accounts = [] } = useAccounts();
  const nameOfAccount = new Map(accounts.map(({ id, name }) => [id, name]));
  const latest = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MOST_SHOWN)
    // A line stays for another payee, and what it says changes.
    .map((payment, index) => ({ ...payment, line: `line-${index}` }));
  return (
    <Stack gap={4}>
      <Heading level={3} look="label">
        {t('Latest')}
      </Heading>
      <Table
        label={t('Latest')}
        look="report"
        rows="large"
        columns={[
          { id: 'date', label: t('Date'), width: 'date' },
          { id: 'account', label: t('Account'), width: 'text' },
          { id: 'amount', label: t('Amount'), width: 'amount', align: 'end' },
        ]}
      >
        {latest.map(({ line, date, account, amount }) => (
          <TableRow
            key={line}
            cells={{
              date: <Text tone="mid">{dayText(date)}</Text>,
              account: <Text tone="mid">{nameOfAccount.get(account)}</Text>,
              amount: <PaidAmount value={amount} fraction="auto" />,
            }}
          />
        ))}
      </Table>
    </Stack>
  );
}
