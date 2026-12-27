import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { EditableCell } from './EditableCell';
import type { RegisterColumnId } from './registerColumns';
import { SplitPartRow } from './SplitPartRow';
import { type RowNames, transactionCells } from './transactionCells';

import type { Transaction } from '@/data';
import {
  Amount,
  ClearedMark,
  IconButton,
  TableRow,
  Text,
} from '@/design-system';

export type RowActions = {
  /** Without these the row is only there to read. */
  onEdit?: (transaction: Transaction, columnId: RegisterColumnId) => void;
  onToggleCleared?: (transaction: Transaction) => void;
  onToggleSplit: (id: string) => void;
  onSelect?: (id: string, isSelected: boolean, isRange: boolean) => void;
  onPickTag?: (tag: string) => void;
  labelOf: (columnId: RegisterColumnId) => string;
};

type TransactionRowProps = {
  transaction: Transaction;
  names: RowNames;
  actions: RowActions;
  /** The balance of the account after it. */
  balance?: number;
  /** Off when the row above is of the same day. */
  isDateShown: boolean;
  isSelected: boolean;
  isCurrent: boolean;
  isSplitOpen: boolean;
};

const markOf = ({ reconciled, cleared }: Transaction) =>
  reconciled ? 'locked' : cleared ? 'cleared' : 'uncleared';

/** One transaction in the register, with the parts of a split below it. */
export const TransactionRow = memo(function TransactionRow({
  transaction,
  names,
  actions,
  balance,
  isDateShown,
  isSelected,
  isCurrent,
  isSplitOpen,
}: TransactionRowProps) {
  const { t } = useTranslation();
  const { id, date, account, is_parent: isSplit } = transaction;
  const { labelOf, onEdit, onSelect, onPickTag, onToggleCleared } = actions;
  const edit =
    onEdit && ((columnId: RegisterColumnId) => onEdit(transaction, columnId));
  const cells = transactionCells(transaction, {
    names,
    labelOf,
    onEdit: edit,
    onPickTag,
  });
  const dayText = names.dayText(date);

  return (
    <TableRow
      hasDivider={isDateShown}
      isCurrent={isCurrent}
      selection={
        onSelect && {
          isSelected,
          label: t('Select {{payee}}, {{day}}', {
            payee: names.payeeName(transaction),
            day: dayText,
          }),
          onChange: (selected, isRange) => onSelect(id, selected, isRange),
        }
      }
      cells={{
        ...cells,
        date: (
          <EditableCell label={dayText} onPress={edit && (() => edit('date'))}>
            {isDateShown && <Text tone="soft">{names.dayCellText(date)}</Text>}
          </EditableCell>
        ),
        account: (
          <EditableCell onPress={edit && (() => edit('account'))}>
            <Text tone="soft">{names.accountOf(account)?.name}</Text>
          </EditableCell>
        ),
        category: isSplit ? (
          <>
            {cells.category}
            <IconButton
              icon={isSplitOpen ? 'chevron-down' : 'chevron-right'}
              label={isSplitOpen ? t('Hide the parts') : t('Show the parts')}
              size="row"
              look="quiet"
              onPress={() => actions.onToggleSplit(id)}
            />
          </>
        ) : (
          cells.category
        ),
        balance: balance !== undefined && (
          <Amount
            value={balance}
            hasSymbol={false}
            tone="negative"
            weight="regular"
          />
        ),
        cleared: (
          <ClearedMark
            state={markOf(transaction)}
            onPress={onToggleCleared && (() => onToggleCleared(transaction))}
          />
        ),
      }}
    >
      {isSplitOpen &&
        transaction.subtransactions.map(part => (
          <SplitPartRow
            key={part.id}
            part={part}
            whole={transaction}
            names={names}
            labelOf={labelOf}
            onEdit={edit}
            onPickTag={onPickTag}
          />
        ))}
    </TableRow>
  );
});
