import { css } from '@emotion/css';

import { motion } from '../motion';
import { media, theme } from '../theme';

const { color, corner, shadow, size, space, text, weight } = theme;

export type SegmentedSurface = 'card' | 'page';

/** The track. Every choice is as wide as its words. Over the full width and on a phone all are equal. */
export const segmentedTrackClass = (
  surface: SegmentedSurface,
  isFullWidth = false,
) =>
  css({
    display: 'inline-grid',
    gridAutoFlow: 'column',
    gridAutoColumns: isFullWidth ? 'minmax(max-content, 1fr)' : 'max-content',
    width: isFullWidth ? 'var(--full-width, 100%)' : undefined,
    maxWidth: '100%',
    height: size.control,
    padding: space[4],
    borderRadius: corner.full,
    background: surface === 'card' ? color.fill : color.track,
    outline: 'none',
    ...(isFullWidth && { '--segment-inset': space[4] }),
    [media.phone]: {
      gridAutoColumns: 'minmax(max-content, 1fr)',
      height: size.controlLarge,
    },
  });

export const segmentClass = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  minWidth: 0,
  height: '100%',
  padding: `0 var(--segment-inset, ${space[16]})`,
  borderRadius: corner.full,
  color: color.inkMid,
  fontSize: text.small,
  fontWeight: weight.medium,
  letterSpacing: 'normal',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  '&::after': { content: '""', position: 'absolute', inset: '-7px 0' },
  '&[data-selected], &[data-hovered]': { color: color.ink },
  '&[data-disabled]': { opacity: 0.4, cursor: 'default' },
  '&[data-focus-visible]': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '1px',
  },
  [media.phone]: { padding: `0 var(--segment-inset, ${space[12]})` },
});

export const segmentPillClass = css({
  position: 'absolute',
  inset: 0,
  borderRadius: corner.full,
  background: color.picked,
  boxShadow: shadow.picked,
  ...motion.slide,
});

/** Keeps the words above the pill. */
export const segmentLabelClass = css({ position: 'relative' });
