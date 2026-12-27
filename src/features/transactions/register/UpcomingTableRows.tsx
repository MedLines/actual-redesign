import { useState } from 'react';

import type { RowNames } from './transactionCells';
import { UpcomingTableRow } from './UpcomingTableRow';
import { useLaterText } from './useLaterText';
import type { UpcomingRows } from './useUpcomingRows';

import { useIsReadOnly } from '@/data';
import { Icon, PlainButton, TableRow, Text } from '@/design-system';

type UpcomingTableRowsProps = {
  rows: UpcomingRows;
  names: RowNames;
};

/** What waits is in sight, what comes later opens with a press. */
export function UpcomingTableRows({ rows, names }: UpcomingTableRowsProps) {
  const laterText = useLaterText();
  const isReadOnly = useIsReadOnly();
  const [isOpen, setIsOpen] = useState(false);
  const { waiting, later } = rows;
  const last = later.at(-1);
  const chevron = (
    <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} size={16} />
  );
  return (
    <>
      {waiting.map(row => (
        <UpcomingTableRow key={row.id} row={row} names={names} />
      ))}
      {last && (
        <TableRow
          kind="upcoming"
          cells={{
            check: chevron,
            date: (
              <PlainButton
                isExpanded={isOpen}
                onPress={() => setIsOpen(!isOpen)}
              >
                {/* A budget to look at has no column of boxes. */}
                {isReadOnly && chevron}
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
