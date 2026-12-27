import { useTranslation } from 'react-i18next';

import type { RegisterSelection } from './RegisterTable';

import type { TransactionSort } from '@/data';
import { TableHeader } from '@/design-system';

type RegisterTableHeaderProps = {
  sort: TransactionSort | undefined;
  onSortChange?: (sort: TransactionSort | undefined) => void;
  selection?: RegisterSelection;
};

const fields: Partial<Record<string, TransactionSort['field']>> = {
  date: 'date',
  account: 'account',
  payee: 'payee',
  notes: 'notes',
  category: 'category',
  // One amount in two columns.
  payment: 'amount',
  deposit: 'amount',
};

const newestFirst: TransactionSort = { field: 'date', direction: 'descending' };

export function RegisterTableHeader({
  sort = newestFirst,
  onSortChange,
  selection,
}: RegisterTableHeaderProps) {
  const { t } = useTranslation();
  // The biggest payment is the lowest amount, so its arrow points the other way.
  const isAmount = sort.field === 'amount';
  const isAscending = sort.direction === 'ascending';
  const columnId = !isAmount ? sort.field : isAscending ? 'payment' : 'deposit';
  return (
    <TableHeader
      sort={{
        columnId,
        direction: isAscending && !isAmount ? 'asc' : 'desc',
      }}
      onSortChange={
        onSortChange &&
        (next => {
          const field = fields[next.columnId];
          if (field === undefined) return;
          if (field === 'amount') {
            const isPayment = next.columnId === 'payment';
            onSortChange(
              columnId === next.columnId
                ? undefined
                : {
                    field,
                    direction: isPayment ? 'ascending' : 'descending',
                  },
            );
            return;
          }
          const direction =
            next.direction === 'asc' ? 'ascending' : 'descending';
          onSortChange(
            field === 'date' && direction === 'descending'
              ? undefined
              : { field, direction },
          );
        })
      }
      selection={
        selection && {
          state: selection.state,
          label: t('Select every transaction'),
          onChange: selection.toggleAll,
        }
      }
    />
  );
}
