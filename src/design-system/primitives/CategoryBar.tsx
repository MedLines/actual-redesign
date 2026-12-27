import { useRef } from 'react';

import { css } from '@emotion/css';

import { useLengthMotion } from '../motion';
import { media, theme, type Hue } from '../theme';

const { color, corner, hue: hueColor } = theme;

type CategoryBarProps = {
  /** From 0 to 1. Below 0 the bar is striped red: more is gone than there was. */
  share: number;
  hue?: Hue;
  /** What the bar says, for screen readers. Leave it out when the amount stands beside it. */
  label?: string;
  /** `ticks` shows what is missing to the whole, `none` compares lengths in a list. */
  rest?: 'ticks' | 'none';
  /** `large` is the one bar of a card, also on a phone. */
  size?: 'regular' | 'large';
  /** A line at another value, such as last month. From 0 to 1. */
  marker?: number;
  /** A dotted line where today is, when the whole is a month. From 0 to 1. */
  today?: number;
};

const trackClass = css({
  position: 'relative',
  display: 'block',
  width: '100%',
  height: '14px',
  borderRadius: corner.bar,
});
const regularClass = css({
  [media.phone]: { height: 'var(--bar-height, 10px)' },
});
const ticksClass = css({
  background: `repeating-linear-gradient(90deg, ${hueColor.tick} 0 1px, transparent 1px 6px)`,
});
const belowZeroClass = css({
  background: `repeating-linear-gradient(135deg, color-mix(in srgb, ${hueColor.base} 60%, ${color.card}) 0 1.5px, ${hueColor.wash} 1.5px 5px)`,
});
const fillClass = css({
  display: 'block',
  height: '100%',
  borderRadius: corner.check,
  background: `linear-gradient(90deg, ${hueColor.barStart}, ${hueColor.base})`,
  boxShadow: `2px 0 0 ${color.card}`,
  transformOrigin: '0 50%',
});
const markerClass = css({
  position: 'absolute',
  insetBlock: '-3px',
  width: '2px',
  borderRadius: corner.bar,
  background: color.ink,
});

const todayClass = css({
  position: 'absolute',
  insetBlock: '-3px',
  borderLeft: `1px dotted ${color.ink}`,
});

const clamp = (share: number) => Math.min(1, Math.max(0, share));

/** How much of something there is: solid for what is there, ticks for the rest. */
export function CategoryBar({
  share,
  hue = 'gray',
  label,
  rest = 'ticks',
  size = 'regular',
  marker,
  today,
}: CategoryBarProps) {
  const fillRef = useRef<HTMLSpanElement>(null);
  useLengthMotion(fillRef, clamp(share), 'X', 'check');
  const isBelowZero = share < 0;
  const width = `${clamp(share) * 100}%`;
  return (
    <span
      className={`${trackClass} ${size === 'regular' ? regularClass : ''} ${isBelowZero ? belowZeroClass : rest === 'ticks' ? ticksClass : ''}`}
      data-hue={isBelowZero ? 'red' : hue}
      role={label === undefined ? undefined : 'img'}
      aria-label={label}
      aria-hidden={label === undefined}
    >
      {!isBelowZero && share > 0 && (
        <span ref={fillRef} className={fillClass} style={{ width }} />
      )}
      {marker !== undefined && (
        <span
          className={markerClass}
          style={{ left: `calc(${clamp(marker) * 100}% - 1px)` }}
        />
      )}
      {today !== undefined && (
        <span
          className={todayClass}
          style={{ left: `${clamp(today) * 100}%` }}
        />
      )}
    </span>
  );
}
