import type { ReactNode } from 'react';

import type { TransactionNames } from '../shared/useTransactionNames';

import { CategoryCell } from './CategoryCell';
import { EditableCell } from './EditableCell';
import { NotesCell } from './NotesCell';
import { PayeeCell } from './PayeeCell';
import type { RegisterColumnId } from './registerColumns';

import type { Transaction } from '@/data';
import { Amount, Icon, Text } from '@/design-system';
import { type CategoryPicture } from '@/features/shared';

/** What every row needs to know, the same for all of them. */
export type RowNames = TransactionNames & {
  pictureOf: (categoryId: string | null) => CategoryPicture;
  dayText: (day: string) => string;
  /** Fits the column of dates. */
  dayCellText: (day: string) => string;
  groupName: (categoryId: string | null) => string;
  /** Stands where a transaction has no category. */
  missingCategory: string;
};

type CellOptions = {
  names: RowNames;
  /** The names of the empty columns, for screen readers. */
  labelOf: (columnId: RegisterColumnId) => string;
  /** Without it the cells are only there to read. */
  onEdit?: (columnId: RegisterColumnId) => void;
  onPickTag?: (tag: string) => void;
  /** A part of a split says only what the whole does not. */
  whole?: Transaction;
};

/** The cells that a transaction and a part of a split have in common. */
export function transactionCells(
  transaction: Transaction,
  { names, labelOf, onEdit, onPickTag, whole }: CellOptions,
): Partial<Record<RegisterColumnId, ReactNode>> {
  const { account, amount, category, payee, notes } = transaction;
  const isTransfer = Boolean(names.payeeOf(payee)?.transfer_acct);
  const amountCell = (columnId: 'payment' | 'deposit', isShown: boolean) => (
    <EditableCell
      align="end"
      label={labelOf(columnId)}
      onPress={onEdit && (() => onEdit(columnId))}
    >
      {isShown && (
        <Amount
          value={amount}
          sign="never"
          hasSymbol={false}
          tone={columnId === 'deposit' ? 'income' : 'plain'}
        />
      )}
    </EditableCell>
  );
  return {
    payee: (
      <PayeeCell
        account={
          !whole && (
            <Text size="small" tone="soft">
              {names.accountOf(account)?.name}
            </Text>
          )
        }
        notes={
          notes && (
            <NotesCell
              isSmall
              notes={notes}
              hueOfTag={names.hueOfTag}
              onEdit={onEdit && (() => onEdit('notes'))}
              onPickTag={onPickTag}
            />
          )
        }
      >
        {payee !== whole?.payee && (
          <EditableCell
            label={labelOf('payee')}
            onPress={onEdit && (() => onEdit('payee'))}
          >
            {isTransfer && <Icon name="swap" size={16} />}
            <Text>{names.payeeName(transaction)}</Text>
          </EditableCell>
        )}
      </PayeeCell>
    ),
    notes: (
      <NotesCell
        notes={notes}
        hueOfTag={names.hueOfTag}
        onEdit={onEdit && (() => onEdit('notes'))}
        onPickTag={onPickTag}
      />
    ),
    group: <Text tone="soft">{names.groupName(category)}</Text>,
    category: (
      <EditableCell onPress={onEdit && (() => onEdit('category'))}>
        <CategoryCell
          kind={names.categoryKind(transaction)}
          category={names.categoryOf(category)}
          picture={names.pictureOf(category)}
          missingText={names.missingCategory}
        />
      </EditableCell>
    ),
    payment: amountCell('payment', amount <= 0),
    deposit: amountCell('deposit', amount > 0),
  };
}
