import { useTranslation } from 'react-i18next';

import { FilterMenu } from '../conditions/FilterMenu';
import type { AccountView } from '../page/accountView';
import type { AccountTransactions } from '../page/useAccountTransactions';
import type { ListState } from '../page/useListState';
import type { ChangeableField } from '../selection/changeableFields';
import { RegisterSelectionBar } from '../selection/RegisterSelectionBar';
import { TransactionMenuItems } from '../selection/TransactionMenuItems';
import { useBulkActions } from '../selection/useBulkActions';
import { useChangeDialog } from '../selection/useChangeDialog';
import { useSelection } from '../selection/useSelection';
import { useSelectionShortcuts } from '../selection/useSelectionShortcuts';
import { useReconciledQuestion } from '../shared/useReconciledQuestion';

import { RegisterEmpty } from './RegisterEmpty';
import { RegisterFilters } from './RegisterFilters';
import { RegisterTable } from './RegisterTable';
import type { useSplits } from './useSplits';
import type { UpcomingRows } from './useUpcomingRows';

import { type Transaction, useIsReadOnly, useRunningBalances } from '@/data';
import {
  Card,
  ContextMenu,
  SearchField,
  type TableColumn,
  Toolbar,
} from '@/design-system';
import { useShortcuts } from '@/features/shortcuts';

type RegisterProps = {
  title: string;
  view: AccountView;
  list: ListState;
  found: AccountTransactions;
  columns: readonly TableColumn[];
  splits: ReturnType<typeof useSplits>;
  upcoming: UpcomingRows;
  currentId: string | null;
  isAdding: boolean;
  onAddingEnd: () => void;
};

/** The list of transactions with its tools, on one card. */
export function Register({
  title,
  view,
  list,
  found,
  columns,
  splits,
  upcoming,
  currentId,
  isAdding,
  onAddingEnd,
}: RegisterProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { transactions } = found;
  const { setFilters, filters } = list;
  const { data: balances } = useRunningBalances(view.accountId ?? '');
  const selection = useSelection(transactions);
  const picked = selection.transactions;
  const [question, mayChange] = useReconciledQuestion();
  const actions = useBulkActions({ mayChange, onDone: selection.clear });
  const [changeDialog, changeField] = useChangeDialog();

  const showOnly = (rows: readonly Transaction[]) => {
    list.showOnly(rows.map(({ id }) => id));
    selection.clear();
  };
  const forPicked = {
    transactions: picked,
    actions,
    onChangeField: (field: ChangeableField) => changeField(field, picked),
    onShowOnly: showOnly,
    onClear: selection.clear,
  };
  useSelectionShortcuts(forPicked);
  useShortcuts({
    'mod+a': isReadOnly ? undefined : () => selection.toggleAll(true),
  });

  return (
    <Card isStretched inset="rows" label={title}>
      {picked.length > 0 ? (
        <RegisterSelectionBar {...forPicked} />
      ) : (
        <Toolbar
          label={t('Tools of the list')}
          end={
            <SearchField
              label={t('Search')}
              look="card"
              value={list.search}
              onChange={list.setSearch}
            />
          }
        >
          <FilterMenu
            value={filters}
            onChange={setFilters}
            onPickSaved={list.applySaved}
          />
        </Toolbar>
      )}
      <RegisterFilters
        list={list}
        count={transactions.length}
        total={found.total}
      />
      <RegisterTable
        label={title}
        columns={columns}
        transactions={transactions}
        splits={splits}
        balances={view.accountId ? balances : undefined}
        upcoming={list.isNarrowed ? undefined : upcoming}
        sort={list.sort}
        onSortChange={list.setSort}
        selection={isReadOnly ? undefined : selection}
        currentId={currentId}
        adding={
          isAdding
            ? { accountId: view.accountId ?? null, onClose: onAddingEnd }
            : undefined
        }
        movesOn={view.scope === 'uncategorized'}
        onPickTag={tag =>
          setFilters({
            ...filters,
            conditions: [
              ...filters.conditions,
              { field: 'notes', op: 'hasTags', value: `#${tag}` },
            ],
          })
        }
        wrapRow={
          isReadOnly
            ? undefined
            : (row, content) => {
                const rows = selection.ids.has(row.id) ? picked : [row];
                return (
                  <ContextMenu
                    label={t('What to do with it')}
                    items={
                      <TransactionMenuItems
                        transactions={rows}
                        actions={actions}
                        onChangeField={field => changeField(field, rows)}
                        onShowOnly={showOnly}
                      />
                    }
                  >
                    {content}
                  </ContextMenu>
                );
              }
        }
      />
      {transactions.length === 0 && (
        <RegisterEmpty
          found={found}
          isNarrowed={list.isNarrowed}
          onClear={list.clear}
        />
      )}
      {changeDialog}
      {question}
    </Card>
  );
}
