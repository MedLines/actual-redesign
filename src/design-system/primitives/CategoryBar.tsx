import { useRef, type CSSProperties } from 'react';

import { css } from '@emotion/css';

import {
  canStep,
  endOf,
  steppedEnd,
  steppedWidth,
  tickGap,
  ticksAfter,
  tickStep,
} from '../internal/barLength';
import { useChartTip } from '../internal/useChartTip';
import { useLengthMotion } from '../internal/useLengthMotion';
import { media, theme, type Hue } from '../theme';

const { color, corner, hue: hueColor } = theme;

type CategoryBarProps = {
  /** From 0 to 1. Below 0 the bar is striped red: more is gone than there was. */
  share: number;
  hue?: Hue;
  /** What the bar says, for screen readers. Leave it out when the amount stands beside it. */
  label?: string;
  /** The numbers behind it, for whoever points at the bar, touches it or reaches it with the Tab key. Not for a bar inside something to press. */
  tip?: string;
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
  '--bar-size': '14px',
  height: 'var(--bar-size)',
  borderRadius: corner.check,
});
const regularClass = css({
  [media.phone]: { '--bar-size': 'var(--bar-height, 10px)' },
});
// The whole height of a row answers, not only the bar.
const tipClass = css({
  '&::before': { content: '""', position: 'absolute', inset: '-11px 0' },
});
const steppedClass = css({
  '--stepped-end': 'var(--share)',
  [canStep]: { width: steppedWidth, '--stepped-end': steppedEnd },
});
// A dashed line, as the browser puts each dash on whole pixels. A pattern in the
// background gets blurred or uneven ticks when the page is zoomed.
const ticksClass = css({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  overflow: 'visible',
  clipPath: ticksAfter('var(--bar-end)'),
  stroke: hueColor.tick,
  strokeWidth: 'var(--bar-size)',
  strokeDasharray: `1 ${tickStep - 1}`,
  shapeRendering: 'crispEdges',
});
// Without a colour space Firefox blends mixed colours in one where it loses most of the lines.
const belowZeroClass = css({
  background: `repeating-linear-gradient(135deg in srgb, color-mix(in srgb, ${hueColor.base} 60%, ${color.card}) 0 1.5px, ${hueColor.wash} 1.5px 5px)`,
});
const fillClass = css({
  position: 'relative',
  display: 'block',
  width: 'var(--bar-end)',
  height: '100%',
  borderRadius: corner.check,
  background: `linear-gradient(90deg, ${hueColor.barStart}, ${hueColor.base})`,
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

/** An empty bar has a tick at its very start, and a full one has none. */
const endIn = (share: number) =>
  share <= 0
    ? `-${tickGap}px`
    : share >= 1
      ? '100%'
      : 'var(--stepped-end, var(--share))';

/** How much of something there is: solid for what is there, ticks for the rest. */
export function CategoryBar({
  share,
  hue = 'gray',
  label,
  tip,
  rest = 'ticks',
  size = 'regular',
  marker,
  today,
}: CategoryBarProps) {
  const fillRef = useRef<HTMLSpanElement>(null);
  const ticksRef = useRef<SVGSVGElement>(null);
  const hasTicks = rest === 'ticks' && share >= 0;
  useLengthMotion(fillRef, clamp(share), {
    corner: 'check',
    ...(hasTicks && { drawn: endOf, uncovers: ticksRef }),
  });
  const { tipFor, tip: shownTip } = useChartTip();
  const isBelowZero = share < 0;
  const name = label ?? tip;
  return (
    <>
      <span
        {...(tip !== undefined && { ...tipFor(tip), tabIndex: 0 })}
        className={`${tip === undefined ? '' : tipClass} ${trackClass} ${size === 'regular' ? regularClass : ''} ${rest === 'ticks' ? steppedClass : ''} ${isBelowZero ? belowZeroClass : ''}`}
        style={
          {
            '--share': `${clamp(share) * 100}%`,
            '--bar-end': endIn(share),
          } as CSSProperties
        }
        data-hue={isBelowZero ? 'red' : hue}
        role={name === undefined ? undefined : 'img'}
        aria-label={name}
        aria-hidden={name === undefined}
      >
        {hasTicks && (
          <svg ref={ticksRef} className={ticksClass}>
            <line x2="100%" y1="50%" y2="50%" />
          </svg>
        )}
        {share > 0 && <span ref={fillRef} className={fillClass} />}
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
      {shownTip}
    </>
  );
}
