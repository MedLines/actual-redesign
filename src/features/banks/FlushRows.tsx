import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme } from '@/design-system';

/** Rows bring the inset of a card along. This takes it back. */
const rowsClass = css({
  marginInline: `-${theme.space[20]}`,
  [media.phone]: { marginInline: `-${theme.space[16]}` },
});

/** Puts `SettingRow`s on the line of the title above them. */
export function FlushRows({ children }: { children: ReactNode }) {
  return <div className={rowsClass}>{children}</div>;
}
