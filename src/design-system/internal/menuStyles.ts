import { css } from '@emotion/css';

import { theme } from '../theme';

import { popoverFrame, popoverList, popoverSurface } from './styles';

export const menuPanelClass = css({
  ...popoverSurface,
  minWidth: '232px',
  maxWidth: 'min(320px, calc(100vw - 24px))',
  borderRadius: theme.corner.menu,
  ...popoverFrame,
});
export const menuListClass = css(popoverList);
