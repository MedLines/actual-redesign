import { useTranslation } from 'react-i18next';

import { transactionsBehind } from '../shared/transactionsBehind';
import { useMonthName } from '../shared/useMonthName';

import type { OverviewMonth } from './overviewOf';

import type { FilterConditions } from '@/data';
import {
  Amount,
  CategoryBar,
  Table,
  type TableColumn,
  TableHeader,
  TableRow,
  Text,
  TextLink,
  useIsPhone,
} from '@/design-system';

type MonthsTableProps = {
  title: string;
  months: readonly OverviewMonth[];
  filters: FilterConditions;
  /** Without what was spent, where there is less room. */
  isShort: boolean;
};

/** One row for each month: a bar for the share that was spent, and what was kept. */
export function MonthsTable({
  title,
  months,
  filters,
  isShort,
}: MonthsTableProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const monthName = useMonthName();
  // Without income, such as with a filter on a category, the bars compare what was spent.
  const hasIncome = months.some(({ income }) => income > 0);
  const highest = Math.max(1, ...months.map(({ spent }) => spent));
  const columns: TableColumn[] = [
    { id: 'month', label: '', width: 'tiny' },
    { id: 'bar', label: '', width: 'equal' },
  ];
  if ((!isShort && !isPhone) || !hasIncome) {
    columns.push({
      id: 'spent',
      label: t('Spent'),
      width: hasIncome ? 'amountOf' : 'amount',
      align: 'end',
    });
  }
  if (hasIncome) {
    columns.push({
      id: 'kept',
      label: t('Kept'),
      width: 'amountNarrow',
      align: 'end',
    });
  }
  return (
    <Table label={t('Each month')} columns={columns} look="report">
      <TableHeader title={title} />
      {months.map(({ month, income, spent }) => (
        <TableRow
          key={month}
          cells={{
            month: (
              <TextLink
                look="plain"
                href={transactionsBehind({ filters, start: month })}
              >
                <Text tone="mid">{monthName(month, 'short')}</Text>
              </TextLink>
            ),
            bar: (
              <CategoryBar
                hue={hasIncome && spent > income ? 'red' : 'sky'}
                share={Math.min(1, spent / (hasIncome ? income || 1 : highest))}
                rest={income > 0 ? 'ticks' : 'none'}
              />
            ),
            spent: (
              <>
                <Amount value={spent} fraction="hide" weight="medium" />
                {hasIncome && (
                  <Text tone="soft" size="small">
                    {' '}
                    {t('of')} <Amount value={income} fraction="hide" />
                  </Text>
                )}
              </>
            ),
            kept: (
              <Amount
                value={income - spent}
                sign="always"
                fraction="hide"
                weight="medium"
              />
            ),
          }}
        />
      ))}
    </Table>
  );
}
