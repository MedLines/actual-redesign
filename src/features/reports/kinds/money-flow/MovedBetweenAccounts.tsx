import { useTranslation } from 'react-i18next';

import { type SankeyMeta, useMoneyFlow } from '@/data';
import {
  Amount,
  Card,
  Table,
  TableHeader,
  TableRow,
  Text,
} from '@/design-system';

/** What went from one account to another. It is not spending, so it stands apart. */
export function MovedBetweenAccounts({ meta }: { meta: SankeyMeta }) {
  const { t } = useTranslation();
  const { data: report } = useMoneyFlow(meta);
  if (!report || report.transfers.length === 0) return null;
  const title = t('Moved between accounts');
  return (
    <Card>
      <Table
        label={title}
        look="report"
        columns={[
          { id: 'from', label: t('From'), width: 'equal' },
          { id: 'to', label: t('To'), width: 'equal' },
          { id: 'amount', label: t('Moved'), width: 'amount', align: 'end' },
        ]}
      >
        <TableHeader />
        {report.transfers.map(({ from, fromName, to, toName, amount }) => (
          <TableRow
            key={`${from}/${to}`}
            cells={{
              from: <Text wrap="truncate">{fromName}</Text>,
              to: <Text wrap="truncate">{toName}</Text>,
              amount: <Amount value={amount} weight="medium" />,
            }}
          />
        ))}
      </Table>
    </Card>
  );
}
