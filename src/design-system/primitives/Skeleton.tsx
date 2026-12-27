import { css } from '@emotion/css';

import { motion } from '../motion';
import { theme } from '../theme';

type SkeletonProps = {
  /** What will stand there: words, a big amount or a picture. */
  shape?: 'line' | 'block' | 'circle';
  width?: 'short' | 'medium' | 'long' | 'full';
};

const widths = { short: '56px', medium: '92px', long: '190px', full: '100%' };
const skeletonClass = css({
  display: 'block',
  flex: 'none',
  maxWidth: '100%',
  borderRadius: theme.corner.small,
  background: `color-mix(in srgb, ${theme.color.ink} 7%, transparent)`,
  ...motion.pulse,
});
const shapes = {
  line: css({ height: '12px' }),
  block: css({ height: '32px' }),
  circle: css({
    width: '26px',
    height: '26px',
    borderRadius: theme.corner.full,
  }),
};

/** The place of something that is still loading. For rows on a card use `SkeletonRows`. */
export function Skeleton({ shape = 'line', width = 'medium' }: SkeletonProps) {
  return (
    <span
      className={`${skeletonClass} ${shapes[shape]}`}
      style={shape === 'circle' ? undefined : { width: widths[width] }}
      data-waiting
      aria-hidden
    />
  );
}
