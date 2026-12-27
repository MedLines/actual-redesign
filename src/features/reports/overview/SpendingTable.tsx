import { useTranslation } from 'react-i18next';

import { formatPercent } from '../shared/percent';

import type { OverviewFigures } from './overviewOf';
import { SpendingGroup } from './SpendingGroup';

import type { FilterConditions } from '@/data';
import {
  Card,
  EmptyState,
  Table,
  type TableColumn,
  TableHeader,
  useIsPhone,
} from '@/design-system';

type SpendingTableProps = {
  figures: OverviewFigures;
  /** The months it covers, both included. */
  start: string;
  end: string;
  filters: FilterConditions;
  emptyText: string;
};

/** Where the money went: every category in its group, with a bar to compare them. */
export function SpendingTable({
  figures,
  start,
  end,
  filters,
  emptyText,
}: SpendingTableProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { groups, spent, monthCount } = figures;
  if (groups.length === 0) {
    return (
      <Card>
        <EmptyState>{emptyText}</EmptyState>
      </Card>
    );
  }
  const highest = Math.max(
    1,
    ...groups.flatMap(({ categories }) => categories.map(c => c.spent)),
  );
  const columns: TableColumn[] = [
    { id: 'picture', label: '', width: 'picture' },
    { id: 'name', label: '', width: 'equal' },
    { id: 'bar', label: '', width: isPhone ? 'barNarrow' : 'wide' },
    ...(isPhone
      ? []
      : [
          {
            id: 'month',
            label: t('A month'),
            width: 'amountNarrow' as const,
            align: 'end' as const,
          },
        ]),
    { id: 'total', label: t('Total'), width: 'amount', align: 'end' },
  ];
  return (
    <Table label={t('Where it went')} columns={columns}>
      <TableHeader title={t('Where it went')} />
      {groups.map(group => (
        <SpendingGroup
          key={group.id}
          group={group}
          share={formatPercent(group.spent / Math.max(1, spent), 0)}
          highest={highest}
          monthCount={monthCount}
          start={start}
          end={end}
          filters={filters}
        />
      ))}
    </Table>
  );
}
