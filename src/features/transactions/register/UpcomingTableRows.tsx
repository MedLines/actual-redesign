import { useState } from 'react';

import type { RowNames } from './transactionCells';
import { UpcomingTableRow } from './UpcomingTableRow';
import { useLaterText } from './useLaterText';
import type { UpcomingRows } from './useUpcomingRows';

import { Icon, PlainButton, TableRow, Text } from '@/design-system';

type UpcomingTableRowsProps = {
  rows: UpcomingRows;
  names: RowNames;
};

/** What waits is in sight, what comes later opens with a press. */
export function UpcomingTableRows({ rows, names }: UpcomingTableRowsProps) {
  const laterText = useLaterText();
  const [isOpen, setIsOpen] = useState(false);
  const { waiting, later } = rows;
  const last = later.at(-1);
  return (
    <>
      {waiting.map(row => (
        <UpcomingTableRow key={row.id} row={row} names={names} />
      ))}
      {last && (
        <TableRow
          kind="upcoming"
          cells={{
            check: (
              <Icon
                name={isOpen ? 'chevron-down' : 'chevron-right'}
                size={16}
              />
            ),
            date: (
              <PlainButton
                isExpanded={isOpen}
                onPress={() => setIsOpen(!isOpen)}
              >
                <Text wrap="none" tone="mid">
                  {laterText({ waiting, later })}
                </Text>
              </PlainButton>
            ),
          }}
        />
      )}
      {isOpen &&
        later.map(row => (
          <UpcomingTableRow key={row.id} row={row} names={names} />
        ))}
    </>
  );
}
