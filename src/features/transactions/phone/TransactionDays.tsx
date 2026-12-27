import { Fragment, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ScrollHere } from '../register/ScrollHere';
import type { RowNames } from '../register/transactionCells';
import { useToggleCleared } from '../register/useToggleCleared';
import type { Selection } from '../selection/useSelection';
import { useReconciledQuestion } from '../shared/useReconciledQuestion';

import { TransactionItem } from './TransactionItem';
import { TransactionSheet } from './TransactionSheet';

import { type Transaction, useDates, useIsReadOnly } from '@/data';
import { Button, ItemList } from '@/design-system';
import { groupBy } from '@/lib/collections';
import { useDialog } from '@/navigation';

type TransactionDaysProps = {
  transactions: readonly Transaction[];
  names: RowNames;
  balances?: ReadonlyMap<string, number>;
  isAccountShown: boolean;
  selection: Selection;
  /** A press then picks a transaction in place of opening it. */
  isPicking: boolean;
  /** A press asks for the category in place of showing the whole transaction. */
  asksCategory: boolean;
  currentId: string | null;
};

const PAGE = 100;
const moreClass = css({ display: 'grid', justifyItems: 'center' });

/** The transactions with a card for each day. */
export function TransactionDays({
  transactions,
  names,
  balances,
  isAccountShown,
  selection,
  isPicking,
  asksCategory,
  currentId,
}: TransactionDaysProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { today, format } = useDates();
  const { open } = useDialog(asksCategory ? 'categorize' : 'transaction');
  const [sheet, setSheet] = useState<{ row: Transaction; isOpen: boolean }>();
  const [limit, setLimit] = useState(PAGE);
  const [question, mayChange] = useReconciledQuestion();
  const toggleCleared = useToggleCleared(mayChange);
  const currentIndex = transactions.findIndex(({ id }) => id === currentId);
  const count = Math.max(limit, currentIndex + 1);
  const days = useMemo(
    () => [...groupBy(transactions.slice(0, count), ({ date }) => date)],
    [transactions, count],
  );
  const rest = transactions.length - count;

  const { ids, toggle } = selection;
  const press = useCallback(
    ({ id }: Transaction) => {
      if (isPicking) toggle(id, !ids.has(id), false);
      else open(id);
    },
    [isPicking, ids, toggle, open],
  );
  const look = useCallback(
    (row: Transaction) => setSheet({ row, isOpen: true }),
    [],
  );
  const hold = useCallback(
    ({ id }: Transaction) => toggle(id, true, false),
    [toggle],
  );
  const mark = useCallback(
    (transaction: Transaction) => void toggleCleared(transaction),
    [toggleCleared],
  );
  return (
    <>
      {days.map(([day, rows]) => {
        const isCurrent = rows.some(({ id }) => id === currentId);
        const Place = isCurrent ? ScrollHere : Fragment;
        const isThisYear = day.slice(0, 4) === today.slice(0, 4);
        const name = format(
          day,
          isThisYear ? 'EEE, MMM d' : 'EEE, MMM d, yyyy',
        );
        return (
          <Place key={day}>
            <ItemList isCard label={name} title={name}>
              {rows.map(row => (
                <TransactionItem
                  key={row.id}
                  transaction={row}
                  names={names}
                  balance={balances?.get(row.id)}
                  isAccountShown={isAccountShown}
                  isSelected={ids.has(row.id) || row.id === currentId}
                  onPress={isReadOnly ? look : press}
                  onHold={isReadOnly ? undefined : hold}
                  onToggleCleared={isReadOnly ? undefined : mark}
                />
              ))}
            </ItemList>
          </Place>
        );
      })}
      {rest > 0 && (
        <div className={moreClass}>
          <Button onPress={() => setLimit(limit + PAGE)}>
            {t('Show {{count}} more', { count: Math.min(rest, PAGE) })}
          </Button>
        </div>
      )}
      {question}
      {sheet && (
        <TransactionSheet
          transaction={sheet.row}
          names={names}
          isOpen={sheet.isOpen}
          onClose={() => setSheet({ ...sheet, isOpen: false })}
        />
      )}
    </>
  );
}
