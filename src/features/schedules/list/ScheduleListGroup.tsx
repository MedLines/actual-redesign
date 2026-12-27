import type { ReactNode } from 'react';

import { Card, CardHeader, ItemList } from '@/design-system';

type ScheduleListGroupProps = {
  title: string;
  total?: number;
  children: ReactNode;
};

export function ScheduleListGroup({
  title,
  total = 0,
  children,
}: ScheduleListGroupProps) {
  return (
    <Card inset="list">
      <CardHeader title={title} amount={total > 0 ? total : undefined} />
      <ItemList label={title}>{children}</ItemList>
    </Card>
  );
}
