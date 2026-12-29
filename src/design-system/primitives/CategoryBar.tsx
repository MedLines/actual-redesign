import { useRef } from 'react';

import { css } from '@emotion/css';

import { useChartTip } from '../internal/useChartTip';
import { useLengthMotion } from '../motion';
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
/** From one tick to the next. */
const tickStep = '6px';
const tickPattern = '1 5';
/** Between the end of the bar and the first tick. */
const gap = '3px';
// It ends with a whole tick, so a full bar, stripes and ticks all end at the same place.
const steppedClass = css({
  width: `calc(round(down, 100% - 1px, ${tickStep}) + 1px)`,
});
// A dashed line, as the browser puts each dash on whole pixels. A pattern in the
// background gets blurred or uneven ticks when the page is zoomed.
const ticksClass = css({
  position: 'absolute',
  insetBlock: 0,
  height: '100%',
  overflow: 'visible',
  stroke: hueColor.tick,
  strokeWidth: 'var(--bar-size)',
  strokeDasharray: tickPattern,
  shapeRendering: 'crispEdges',
});
// Without a colour space Firefox blends mixed colours in one where it loses most of the lines.
const belowZeroClass = css({
  background: `repeating-linear-gradient(135deg in srgb, color-mix(in srgb, ${hueColor.base} 60%, ${color.card}) 0 1.5px, ${hueColor.wash} 1.5px 5px)`,
});
const fillClass = css({
  position: 'relative',
  display: 'block',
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

/**
 * The first tick after a bar that is not full. The bar ends just before it, so
 * its length is right to half a step and the gap is the same in every bar.
 */
const firstTick = (share: number) =>
  `clamp(${tickStep}, round(${share * 100}% + ${gap}, ${tickStep}), 100% - 1px)`;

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
  useLengthMotion(fillRef, clamp(share), 'X', 'check');
  const { tipFor, tip: shownTip } = useChartTip();
  const isBelowZero = share < 0;
  const name = label ?? tip;
  const hasTicks = rest === 'ticks' && !isBelowZero && share < 1;
  const start = share > 0 ? firstTick(share) : '0px';
  const width = hasTicks ? `calc(${start} - ${gap})` : `${clamp(share) * 100}%`;
  return (
    <>
      <span
        {...(tip !== undefined && { ...tipFor(tip), tabIndex: 0 })}
        className={`${tip === undefined ? '' : tipClass} ${trackClass} ${size === 'regular' ? regularClass : ''} ${rest === 'ticks' ? steppedClass : ''} ${isBelowZero ? belowZeroClass : ''}`}
        data-hue={isBelowZero ? 'red' : hue}
        role={name === undefined ? undefined : 'img'}
        aria-label={name}
        aria-hidden={name === undefined}
      >
        {hasTicks && (
          <svg
            className={ticksClass}
            style={{ left: start, width: `calc(100% - ${start})` }}
          >
            <line x2="100%" y1="50%" y2="50%" />
          </svg>
        )}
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
      {shownTip}
    </>
  );
}
