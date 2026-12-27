import { Separator } from 'react-aria-components';

import { css } from '@emotion/css';

import { theme } from '../theme';

const dividerClass = css({
  height: '1px',
  margin: theme.space[8],
  border: 0,
  background: theme.color.popoverDivider,
});

/** A line in a `Menu`, before what deletes or closes. */
export function MenuDivider() {
  return <Separator className={dividerClass} />;
}
