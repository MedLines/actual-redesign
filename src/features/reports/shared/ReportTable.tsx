import type { ReportTableCell, ReportTableData } from './reportTable';

import {
  Amount,
  Card,
  Table,
  type TableColumn,
  TableHeader,
  TableRow,
  type TableSort,
  Text,
  TextLink,
  useIsPhone,
} from '@/design-system';

/** With more columns than this they are as narrow as their amounts. */
const COLUMNS_WITH_ROOM = 6;
const COLUMNS_WITH_ROOM_ON_A_PHONE = 4;
/** More columns than this scroll sideways where the window is narrow, and leave out the cents. */
const COLUMNS_THAT_FIT = 8;
const COLUMNS_THAT_FIT_ON_A_PHONE = 5;

/** Room for names such as "Getting around", by the number of columns. */
const nameWidthOnAPhone: Partial<Record<number, TableColumn['width']>> = {
  3: 'name',
  4: 'label',
};

type ReportTableProps = {
  data: ReportTableData;
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
};

/** The figures behind the chart of a report. */
export function ReportTable({ data, sort, onSortChange }: ReportTableProps) {
  const isPhone = useIsPhone();
  const shown = data.columns.filter(column => !(isPhone && column.isWideOnly));
  const size = isPhone ? 'small' : 'body';
  const isScrollable =
    shown.length > (isPhone ? COLUMNS_THAT_FIT_ON_A_PHONE : COLUMNS_THAT_FIT);
  const lastId = shown.at(-1)?.id;
  const widthOf = (index: number): TableColumn['width'] => {
    const hasRoom =
      shown.length <=
      (isPhone ? COLUMNS_WITH_ROOM_ON_A_PHONE : COLUMNS_WITH_ROOM);
    if (index === 0) {
      if (isPhone) return nameWidthOnAPhone[shown.length] ?? 'equal';
      return hasRoom ? 'equal' : 'name';
    }
    if (shown[index]?.isText) return 'equal';
    if (hasRoom) return 'figure';
    return index === shown.length - 1 && !isPhone ? 'amount' : 'figureNarrow';
  };
  const columns = shown.map((column, index): TableColumn => ({
    id: column.id,
    label: column.label,
    width: widthOf(index),
    align: index === 0 || column.isText ? 'start' : 'end',
    isSortable: column.isSortable,
  }));

  const show = (cell: ReportTableCell | undefined, isStrong: boolean) => {
    if (!cell) return null;
    const weight = isStrong ? 'medium' : 'regular';
    const content =
      'amount' in cell ? (
        <Amount
          value={cell.amount}
          sign={cell.sign}
          weight={weight}
          size={size}
          fraction={cell.isWhole || isPhone || isScrollable ? 'hide' : 'auto'}
        />
      ) : (
        <Text weight={weight} size={size}>
          {cell.text}
        </Text>
      );
    return cell.href === undefined ? (
      content
    ) : (
      <TextLink look="plain" size={size} href={cell.href}>
        {content}
      </TextLink>
    );
  };
  const cellsOf = (
    cells: Readonly<Record<string, ReportTableCell>>,
    isTotal: boolean,
  ) =>
    Object.fromEntries(
      shown.map(({ id }) => [id, show(cells[id], isTotal || id === lastId)]),
    );

  return (
    <Card isStretched>
      <Table
        label={data.label}
        columns={columns}
        look="report"
        isScrollable={isScrollable}
      >
        <TableHeader sort={sort} onSortChange={onSortChange} />
        {data.rows.map(row => (
          <TableRow
            key={row.id}
            kind={row.isPart ? 'child' : 'regular'}
            cells={cellsOf(row.cells, false)}
          />
        ))}
        {data.total && (
          <TableRow kind="total" cells={cellsOf(data.total.cells, true)} />
        )}
      </Table>
    </Card>
  );
}
