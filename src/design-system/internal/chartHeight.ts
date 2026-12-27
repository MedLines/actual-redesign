import { css } from '@emotion/css';

/** `page` is the one chart of a page, `fill` takes the height of a stretched `Card`. */
export type ChartHeight = 'medium' | 'large' | 'page' | 'fill';

export const plotHeights: Record<ChartHeight, string | undefined> = {
  medium: '150px',
  large: '290px',
  page: '278px',
  fill: undefined,
};

const fillClass = css({
  display: 'flex',
  flex: '1 1 0',
  flexDirection: 'column',
  minHeight: 0,
  '& > :first-child': { flex: '1 1 0', minHeight: '64px' },
});

/** For the figure around a chart. What it draws in comes first. */
export const fillClassFor = (height: string | undefined) =>
  height === 'fill' ? fillClass : undefined;
