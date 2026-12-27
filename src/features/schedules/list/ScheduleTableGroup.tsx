import type { ReactNode } from 'react';

import { Amount, Card, TableGroupHeader } from '@/design-system';

type ScheduleTableGroupProps = {
  title: string;
  total?: number;
  /** The last one reaches the bottom of the page. */
  isLast: boolean;
  children: ReactNode;
};

export function ScheduleTableGroup({
  title,
  total = 0,
  isLast,
  children,
}: ScheduleTableGroupProps) {
  return (
    <Card inset="list" isStretched={isLast}>
      <TableGroupHeader
        title={title}
        cells={{
          amount: total > 0 && (
            <Amount value={total} size="title" fraction="hide" />
          ),
        }}
      />
      {children}
    </Card>
  );
}
