import type { ComponentProps } from 'react';

import { useIsReadOnly } from '@/data';
import { MovableRow } from '@/design-system';

/** A category or a group in its place. It can be dragged, unless the budget is only there to look at. */
export function OrderedRow(props: ComponentProps<typeof MovableRow>) {
  const isReadOnly = useIsReadOnly();
  return isReadOnly ? props.children : <MovableRow {...props} />;
}
