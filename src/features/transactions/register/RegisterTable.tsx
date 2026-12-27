import { Fragment, type ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useReconciledQuestion } from '../shared/useReconciledQuestion';

import { AddTransactionRow } from './AddTransactionRow';
import { EditTransactionRow } from './EditTransactionRow';
import { FoldedColumnsContext } from './foldedColumns';
import { RegisterTableHeader } from './RegisterTableHeader';
import { ScrollHere } from './ScrollHere';
import { type RowActions, TransactionRow } from './TransactionRow';
import { UpcomingTableRows } from './UpcomingTableRows';
import { useFittingColumns } from './useFittingColumns';
import { useIsDrawn } from './useIsDrawn';
import { useRegisterEditing } from './useRegisterEditing';
import { useRowNames } from './useRowNames';
import type { useSplits } from './useSplits';
import { useToggleCleared } from './useToggleCleared';
import type { UpcomingRows } from './useUpcomingRows';

import { type Transaction, type TransactionSort, useIsReadOnly } from '@/data';
import {
  Button,
  Table,
  TableAction,
  type TableColumn,
  theme,
} from '@/design-system';

export type RegisterSelection = {
  ids: ReadonlySet<string>;
  state: 'none' | 'some' | 'all';
  toggle: (id: string, isSelected: boolean, isRange: boolean) => void;
  toggleAll: (isSelected: boolean) => void;
};

type RegisterTableProps = {
  label: string;
  columns: readonly TableColumn[];
  transactions: readonly Transaction[];
  splits: ReturnType<typeof useSplits>;
  /** The balance of the account after each transaction. */
  balances?: ReadonlyMap<string, number>;
  upcoming?: UpcomingRows;
  sort?: TransactionSort;
  /** `undefined` goes back to newest first. */
  onSortChange?: (sort: TransactionSort | undefined) => void;
  selection?: RegisterSelection;
  /** Puts a row inside something else, such as its menu. */
  wrapRow?: (transaction: Transaction, row: ReactNode) => ReactNode;
  /** The one that was asked for. It is marked. */
  currentId?: string | null;
  /** An empty row on top. The account is filled in when it is known. */
  adding?: { accountId: string | null; onClose: () => void };
  onPickTag?: (tag: string) => void;
  /** Saves as soon as a category is picked and opens the next row. */
  movesOn?: boolean;
};

const PAGE = 100;
/** More than fit on a screen. */
const FIRST = 30;
const ROW_HEIGHT = 36;

const moreClass = css({
  display: 'grid',
  placeItems: 'center',
  padding: theme.space[12],
});

/** Transactions in columns, changed in place where the budget can change. */
export function RegisterTable({
  label,
  columns,
  transactions,
  splits,
  balances,
  upcoming,
  sort,
  onSortChange,
  selection,
  wrapRow = (_, row) => row,
  currentId = null,
  adding,
  onPickTag,
  movesOn = false,
}: RegisterTableProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const names = useRowNames();
  const [dialog, mayChange] = useReconciledQuestion();
  const toggleCleared = useToggleCleared(mayChange);
  const { editing, openRow, start, close } = useRegisterEditing();
  const { ref, fitting, folded } = useFittingColumns(columns);
  const [limit, setLimit] = useState(PAGE);
  const isDrawn = useIsDrawn();

  const currentIndex = transactions.findIndex(({ id }) => id === currentId);
  const shown = transactions.slice(0, Math.max(limit, currentIndex + 1));
  const rest = transactions.length - shown.length;
  // What is in sight comes first, and the rest of the page a moment later.
  const drawn = isDrawn || currentIndex >= 0 ? shown : shown.slice(0, FIRST);
  const isByDay = sort === undefined || sort.field === 'date';

  const toggleSelected = selection?.toggle;
  const { toggle: toggleSplit } = splits;
  const actions = useMemo<RowActions>(() => {
    const labels = new Map(columns.map(column => [column.id, column.label]));
    return {
      onEdit: isReadOnly
        ? undefined
        : (transaction, columnId) => void start(transaction, columnId),
      onToggleCleared: isReadOnly
        ? undefined
        : transaction => void toggleCleared(transaction),
      onToggleSplit: toggleSplit,
      onSelect: toggleSelected,
      onPickTag,
      labelOf: columnId => labels.get(columnId) ?? '',
    };
  }, [
    isReadOnly,
    columns,
    start,
    toggleCleared,
    toggleSplit,
    toggleSelected,
    onPickTag,
  ]);

  const openNext = (index: number) => {
    const next = transactions[index + 1];
    if (next) void start(next, 'category');
  };

  return (
    <FoldedColumnsContext value={folded}>
      <div ref={ref}>
        <Table label={label} columns={fitting} look="register">
          <RegisterTableHeader
            sort={sort}
            onSortChange={onSortChange}
            selection={selection}
          />
          {adding && <AddTransactionRow ref={openRow} {...adding} />}
          {upcoming && <UpcomingTableRows rows={upcoming} names={names} />}
          {drawn.map((transaction, index) => {
            const { id, date } = transaction;
            if (editing?.id === id) {
              return (
                <EditTransactionRow
                  key={id}
                  ref={openRow}
                  transaction={transaction}
                  startsIn={editing.columnId}
                  onClose={() => close(id)}
                  onCategorized={movesOn ? () => openNext(index) : undefined}
                />
              );
            }
            const Place = id === currentId ? ScrollHere : Fragment;
            return (
              <Place key={id}>
                {wrapRow(
                  transaction,
                  <TransactionRow
                    transaction={transaction}
                    names={names}
                    actions={actions}
                    balance={balances?.get(id)}
                    isDateShown={!isByDay || shown[index - 1]?.date !== date}
                    isSelected={selection?.ids.has(id) ?? false}
                    isCurrent={id === currentId}
                    isSplitOpen={transaction.is_parent && splits.isOpen(id)}
                  />,
                )}
              </Place>
            );
          })}
          {drawn.length < shown.length && (
            <div
              style={{ height: (shown.length - drawn.length) * ROW_HEIGHT }}
            />
          )}
          {rest > 0 && (
            <TableAction>
              <div className={moreClass}>
                <Button size="small" onPress={() => setLimit(limit + PAGE)}>
                  {t('Show {{count}} more', { count: Math.min(rest, PAGE) })}
                </Button>
              </div>
            </TableAction>
          )}
        </Table>
      </div>
      {dialog}
    </FoldedColumnsContext>
  );
}
