import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme } from '@/design-system';

const wideClass = css({
  padding: `${theme.space[8]} ${theme.space[20]}`,
  [media.phone]: { paddingInline: theme.space[16] },
});

/** A field that takes the whole width of the settings, in line with the rows. */
export function WideSetting({ children }: { children: ReactNode }) {
  return <div className={wideClass}>{children}</div>;
}
