import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RowNames } from '../register/transactionCells';
import { useLaterText } from '../register/useLaterText';
import type { UpcomingRow, UpcomingRows } from '../register/useUpcomingRows';
import { useUpcomingStatus } from '../shared/useUpcomingStatus';

import { UpcomingSheet } from './UpcomingSheet';

import { useIsReadOnly } from '@/data';
import { Badge, CategoryIcon, Icon, ItemList, ListItem } from '@/design-system';

type UpcomingListProps = {
  rows: UpcomingRows;
  names: RowNames;
};

/** What the schedules still bring. What waits is in sight, the rest opens with a press. */
export function UpcomingList({ rows, names }: UpcomingListProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const statusOf = useUpcomingStatus();
  const [areAllShown, setAreAllShown] = useState(false);
  const [sheet, setSheet] = useState<{ row: UpcomingRow; isOpen: boolean }>();
  const laterText = useLaterText();
  const { waiting, later } = rows;
  const last = later.at(-1);
  const nameOf = ({ payee }: UpcomingRow) =>
    names.payeeName({ payee, imported_payee: null });
  if (waiting.length + later.length === 0) return null;

  const shown = areAllShown ? [...waiting, ...later] : waiting;
  return (
    <>
      <ItemList isCard label={t('Scheduled payments')} title={t('Scheduled')}>
        {shown.map(row => {
          const { text, hue } = statusOf(row);
          return (
            <ListItem
              key={row.id}
              picture={
                <CategoryIcon {...names.pictureOf(row.category)} size={38} />
              }
              name={nameOf(row)}
              detail={names.dayText(row.date)}
              amount={row.amount}
              amountTone="income"
              state={
                row.status !== 'upcoming' && <Badge hue={hue}>{text}</Badge>
              }
              onPress={
                isReadOnly ? undefined : () => setSheet({ row, isOpen: true })
              }
            />
          );
        })}
        {last && (
          <ListItem
            picture={
              <Icon
                name={areAllShown ? 'chevron-down' : 'chevron-right'}
                size={16}
              />
            }
            name={areAllShown ? t('Show fewer') : laterText(rows)}
            onPress={() => setAreAllShown(!areAllShown)}
          />
        )}
      </ItemList>
      {sheet && (
        <UpcomingSheet
          row={sheet.row}
          payeeName={nameOf(sheet.row)}
          isOpen={sheet.isOpen}
          onClose={() => setSheet({ ...sheet, isOpen: false })}
        />
      )}
    </>
  );
}
