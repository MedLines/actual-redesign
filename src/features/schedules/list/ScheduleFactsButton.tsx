import type { ReactNode } from 'react';

import type { ScheduleRowData } from './scheduleRows';
import { useScheduleFacts } from './useScheduleFacts';

import { Facts, PlainButton, Popover } from '@/design-system';

type ScheduleFactsButtonProps = { row: ScheduleRowData; children: ReactNode };

/** Shows what the table has no room for, where a schedule cannot be edited. */
export function ScheduleFactsButton({
  row,
  children,
}: ScheduleFactsButtonProps) {
  const factsOf = useScheduleFacts();
  return (
    <Popover title={row.name} trigger={<PlainButton>{children}</PlainButton>}>
      <Facts facts={factsOf(row)} />
    </Popover>
  );
}
