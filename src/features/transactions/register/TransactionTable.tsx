import { useTranslation } from 'react-i18next';

import { RegisterTable } from './RegisterTable';
import { useRegisterColumns } from './useRegisterColumns';
import { useSplits } from './useSplits';

import { type TransactionQuery, useTransactions } from '@/data';
import { EmptyState } from '@/design-system';

type TransactionTableProps = {
  /** What the transactions are, `Groceries in December`. */
  label: string;
  query: TransactionQuery;
};

const inAnyAccount = ['balance'] as const;
const inOneAccount = ['balance', 'account'] as const;

/** A list of transactions inside something else. They can be changed in place. */
export function TransactionTable({ label, query }: TransactionTableProps) {
  const { t } = useTranslation();
  const { data } = useTransactions(query);
  const splits = useSplits();
  const { columns } = useRegisterColumns({
    viewId: query.accountId ?? 'all-accounts',
    without: query.accountId ? inOneAccount : inAnyAccount,
  });
  if (!data) return null;
  if (data.transactions.length === 0) {
    return <EmptyState>{t('No transactions yet.')}</EmptyState>;
  }
  return (
    <RegisterTable
      label={label}
      columns={columns}
      transactions={data.transactions}
      splits={splits}
    />
  );
}
