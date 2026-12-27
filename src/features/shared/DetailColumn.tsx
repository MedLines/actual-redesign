import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Stack, theme } from '@/design-system';

type DetailColumnProps = {
  /** The parts it is made of. What belongs together stands in a `Stack`. */
  children: ReactNode;
  /** `Button`s that stay at the bottom of the card. */
  actions: ReactNode;
};

const columnClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: theme.space[12],
  minHeight: '100%',
});

// Equally wide, unless one of them needs more room for its words.
const actionsClass = css({
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(max-content, 1fr)',
  gap: theme.space[8],
});

/** Everything about one row of a list, in the card at the side or in a panel. */
export function DetailColumn({ children, actions }: DetailColumnProps) {
  return (
    <div className={columnClass}>
      <Stack gap={20}>{children}</Stack>
      <div className={actionsClass}>{actions}</div>
    </div>
  );
}
