import type { CSSProperties } from 'react';

import { media, theme } from '../theme';

/** With more columns than this there is no room between them, and they read as one shape. */
const MOST_APART = 60;
/** How much of the width all the gaps together may take. */
const MOST_ROOM = 30;

export const areColumnsJoined = (count: number) => count > MOST_APART;

/** The gap of a row of columns, and of the names below them. It needs `columnGapStyle` on the same element. */
export const columnGap = {
  gap: `min(${theme.space[4]}, var(--column-gap))`,
  [media.phone]: { gap: `min(${theme.space[2]}, var(--column-gap))` },
};

/** Any number of columns fits, because the gaps never take more than their share. */
export const columnGapStyle = (count: number) =>
  ({
    '--column-gap': areColumnsJoined(count)
      ? '0px'
      : `${MOST_ROOM / Math.max(1, count - 1)}%`,
  }) as CSSProperties;
