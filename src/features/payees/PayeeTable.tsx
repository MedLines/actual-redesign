import { useTranslation } from 'react-i18next';

import type { PayeeGroup } from './payeeGroups';
import { PayeeRow } from './PayeeRow';
import { PayeeSelectionBar } from './PayeeSelectionBar';
import type { PayeeChanges } from './usePayeeChanges';
import { usePayeeGroupTitle } from './usePayeeGroupTitle';

import { useIsReadOnly } from '@/data';
import {
  Amount,
  Card,
  Table,
  type TableColumn,
  TableGroupHeader,
  TableHeader,
  type TableSort,
  useRangeSelection,
} from '@/design-system';

type PayeeTableProps = {
  groups: readonly PayeeGroup[];
  currentId: string | undefined;
  onOpen: (id: string) => void;
  sort: TableSort;
  onSortChange: (sort: TableSort) => void;
  selected: ReadonlySet<string>;
  onSelectedChange: (selected: ReadonlySet<string>) => void;
  onMerge: () => void;
  changes: PayeeChanges;
};

export function PayeeTable({
  groups,
  currentId,
  onOpen,
  sort,
  onSortChange,
  selected,
  onSelectedChange,
  onMerge,
  changes,
}: PayeeTableProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const titleOf = usePayeeGroupTitle();
  const payees = groups.flatMap(group => group.payees);
  const selection = useRangeSelection(
    payees.map(({ id }) => id),
    selected,
    onSelectedChange,
  );
  const selectedPayees = payees.filter(({ id }) => selected.has(id));

  const columns: TableColumn[] = [
    ...(isReadOnly
      ? []
      : [{ id: 'check', label: '', width: 'check' } as const]),
    { id: 'picture', label: '', width: 'picture' },
    { id: 'name', label: t('Payee'), width: 'text', isSortable: true },
    // Favorites have a group of their own, so the star is only there to change it.
    ...(isReadOnly
      ? []
      : [{ id: 'favorite', label: '', width: 'mark' } as const]),
    { id: 'bar', label: '', width: 'bar' },
    {
      id: 'count',
      label: t('Payments'),
      width: 'amount',
      align: 'end',
      isSortable: true,
    },
    {
      id: 'total',
      label: t('Total'),
      width: 'amount',
      align: 'end',
      isSortable: true,
    },
  ];

  return (
    <Table label={t('Payees')} columns={columns}>
      {selectedPayees.length > 0 ? (
        <PayeeSelectionBar
          payees={selectedPayees}
          changes={changes}
          onMerge={onMerge}
          onClear={() => selection.toggleAll(false)}
        />
      ) : (
        <TableHeader
          sort={sort}
          onSortChange={onSortChange}
          selection={
            isReadOnly
              ? undefined
              : {
                  state: selection.state,
                  label: t('Select all'),
                  onChange: selection.toggleAll,
                }
          }
        />
      )}
      {groups.map(({ id, payees: members, total }) => (
        <Card key={id} inset="list" isStretched={id === groups.at(-1)?.id}>
          <TableGroupHeader
            title={titleOf(id)}
            cells={{
              total: id !== 'unused' && (
                <Amount value={Math.abs(total)} size="title" fraction="hide" />
              ),
            }}
          />
          {members.map(payee => (
            <PayeeRow
              key={payee.id}
              payee={payee}
              isCurrent={payee.id === currentId}
              isSelected={selected.has(payee.id)}
              onSelect={(isSelected, isRange) =>
                selection.toggle(payee.id, isSelected, isRange)
              }
              onOpen={() => onOpen(payee.id)}
              onFavoriteChange={isFavorite =>
                void changes.setFavorite([payee], isFavorite)
              }
            />
          ))}
        </Card>
      ))}
    </Table>
  );
}
