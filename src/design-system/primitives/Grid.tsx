import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme, type Space } from '../theme';

type GridProps = {
  children: ReactNode;
  /** How many columns on a wide window. */
  columns?: 2 | 3 | 4 | 5 | 6 | 12;
  /** How many columns on a phone. */
  phoneColumns?: 1 | 2 | 3 | 4;
  gap?: Space;
};

/** Equal columns. For fields side by side in a form and for cards on a dashboard. */
export function Grid({
  children,
  columns = 2,
  phoneColumns = 1,
  gap = 12,
}: GridProps) {
  return (
    <div
      className={css({
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: theme.space[gap],
        [media.phone]: {
          gridTemplateColumns: `repeat(${phoneColumns}, minmax(0, 1fr))`,
        },
      })}
    >
      {children}
    </div>
  );
}
