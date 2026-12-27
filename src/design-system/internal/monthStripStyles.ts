import { css } from '@emotion/css';

import { media, theme } from '../theme';

const { color, corner, shadow, size, space, weight } = theme;

export const barClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[4],
  height: size.control,
  padding: `0 ${space[4]}`,
  borderRadius: corner.full,
  background: color.track,
});
export const viewClass = css({ position: 'relative', flex: 1, minWidth: 0 });
export const stripClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  height: space[32],
  overflow: 'auto hidden',
  overscrollBehaviorX: 'contain',
  scrollbarWidth: 'none',
  '&& > *': { flex: 'none' },
});
export const moreAfterClass = css({
  maskImage: 'linear-gradient(270deg, transparent, currentColor 48px)',
});
// The months end before the way back, so it cuts no name in half.
export const returnAfterClass = css({
  maskImage: 'linear-gradient(270deg, transparent 104px, currentColor 152px)',
});
// The year of the months in sight stays at the start, and the others pass behind it.
export const yearClass = css({
  position: 'sticky',
  zIndex: 1,
  left: 0,
  padding: `0 ${space[12]} 0 ${space[8]}`,
  lineHeight: space[32],
  background: `linear-gradient(${color.track} 0 0), ${color.page}`,
});
// Months fade as they go behind it.
export const stuckYearClass = css({
  paddingRight: space[40],
  marginRight: `-${space[24]}`,
  maskImage: 'linear-gradient(270deg, transparent, currentColor 32px)',
  pointerEvents: 'none',
});
// The way back stands on it, so it cuts no name in half.
export const stuckYearWithReturnClass = css({
  paddingRight: `calc(${space[40]} * 4 + ${space[12]})`,
  marginRight: `calc(${space[40]} * -4)`,
});
export const monthClass = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  minWidth: '96px',
  height: space[32],
  padding: `0 ${space[12]}`,
  borderRadius: corner.full,
  color: color.inkMid,
  fontWeight: weight.medium,
  whiteSpace: 'nowrap',
  [media.medium]: { minWidth: '64px' },
  '&:hover': { color: color.ink },
});
// The months that show lie on one band, from the first to the last.
export const shownClass = css({
  borderRadius: 0,
  background: `color-mix(in srgb, ${color.picked} 45%, transparent)`,
  color: color.ink,
});
export const firstShownClass = css({
  borderStartStartRadius: corner.full,
  borderEndStartRadius: corner.full,
});
export const lastShownClass = css({
  borderStartEndRadius: corner.full,
  borderEndEndRadius: corner.full,
});
export const chosenClass = css({
  color: color.ink,
  // Of its own, so it can slide to the next month.
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: corner.full,
    background: color.picked,
    boxShadow: `0 0 0 1px ${color.line}, ${shadow.picked}`,
  },
  '& > *': { position: 'relative' },
});
export const fullNameClass = css({ [media.medium]: { display: 'none' } });
export const shortNameClass = css({
  display: 'none',
  [media.medium]: { display: 'inline' },
});
export const currentClass = css({
  '&&': { position: 'absolute' },
  bottom: '3px',
  width: '4px',
  height: '4px',
  borderRadius: corner.full,
  background: color.attention,
});
