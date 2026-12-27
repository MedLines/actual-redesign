import { css } from '@emotion/css';

import { theme } from '../theme';

const keyClass = css({
  display: 'inline-grid',
  placeItems: 'center',
  minWidth: '24px',
  height: '24px',
  padding: `0 ${theme.space[8]}`,
  borderRadius: theme.corner.small,
  background: theme.color.fill,
  color: theme.color.inkMid,
  fontFamily: 'inherit',
  fontSize: theme.text.small,
});

/** A key on the keyboard, in help and in search. */
export function Kbd({ children }: { children: string }) {
  return <kbd className={keyClass}>{children}</kbd>;
}
