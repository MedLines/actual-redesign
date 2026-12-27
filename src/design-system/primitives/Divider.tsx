import { css } from '@emotion/css';

import { theme } from '../theme';

const dividerClass = css({
  height: '1px',
  margin: 0,
  border: 0,
  background: theme.color.line,
});

/** A thin line between two groups on one card. */
export function Divider() {
  return <hr className={dividerClass} />;
}
