import { css } from '@emotion/css';

import { media, theme } from '../theme';

/** The one big number of a card. */
export const displayStyle = {
  fontSize: theme.text.display,
  lineHeight: theme.space[40],
  letterSpacing: '-0.022em',
  [media.phone]: { letterSpacing: '-0.035em' },
} as const;

/** The cents or the unit after it. */
export const smallPartClass = css({
  marginLeft: theme.space[2],
  color: theme.color.inkSoft,
  fontSize: theme.text.title,
  letterSpacing: '-0.01em',
  [media.phone]: { marginLeft: 0, color: theme.color.inkFaint },
});
