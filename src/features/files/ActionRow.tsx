import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme } from '@/design-system';

const rowClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.space[8],
  [media.phone]: {
    display: 'grid',
    width: '100%',
    '& > *': { minHeight: theme.space[48] },
  },
});

/** The buttons of a page: beside each other, and under each other on a phone. */
export function ActionRow({ children }: { children: ReactNode }) {
  return <div className={rowClass}>{children}</div>;
}
