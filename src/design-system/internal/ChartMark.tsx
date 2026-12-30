import { useRef, type CSSProperties } from 'react';

import { css } from '@emotion/css';

import { media, theme, type Hue } from '../theme';

import { paleShade, shadeColor, type HueShade } from './hueShade';
import { useLengthMotion } from './useLengthMotion';

const { color, hue: hueColor } = theme;

type ChartMarkProps = {
  hue: Hue;
  /** To tell it from others of the same hue. */
  shade?: HueShade;
  /** Its length as a share of the chart, from 0 to 1. */
  length: number;
  direction: 'up' | 'down' | 'along';
  /** What is still to come: the same colour, paler. */
  isExpected?: boolean;
  /** `due` is a bill to come, as ticks. `back` is money that came back, as an outline. */
  kind?: 'solid' | 'due' | 'back';
  isDimmed?: boolean;
  /** For new charts and thin marks, one even colour. */
  isFlat?: boolean;
  position?: CSSProperties;
};

const markClass = css({
  display: 'block',
  borderRadius: theme.corner.bar,
  [media.hover]: { '*:hover > &': { filter: 'brightness(0.93)' } },
});
const dueClass = css({
  background: `repeating-linear-gradient(to top in srgb, color-mix(in srgb, ${color.ink} 45%, ${color.card}) 0 1.5px, transparent 1.5px 4px)`,
});
const backClass = css({ boxShadow: `inset 0 0 0 1.3px ${hueColor.base}` });
const dimmedClass = css({ opacity: 0.62 });
const angles = { up: 'to top', down: 'to bottom', along: 'to right' };
const origins = { up: '50% 100%', down: '50% 0', along: '0 50%' };

/** One bar of a chart. */
export function ChartMark({
  hue,
  shade = 0,
  length,
  direction,
  isExpected = false,
  kind = 'solid',
  isDimmed = false,
  isFlat = false,
  position,
}: ChartMarkProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useLengthMotion(ref, length, { axis: direction === 'along' ? 'X' : 'Y' });
  const [start, end] = shade
    ? [
        paleShade(shade, isExpected ? 20 : 55),
        isExpected ? paleShade(shade, 34) : shadeColor(shade),
      ]
    : isExpected
      ? [hueColor.paleStart, hueColor.pale]
      : [hueColor.columnStart, hueColor.base];
  const size = `${length * 100}%`;
  return (
    <span
      ref={ref}
      className={`${markClass} ${kind === 'due' ? dueClass : ''} ${kind === 'back' ? backClass : ''} ${isDimmed ? dimmedClass : ''}`}
      data-hue={hue}
      style={{
        ...(kind === 'solid' && {
          background: isFlat
            ? end
            : `linear-gradient(${angles[direction]}, ${start}, ${end})`,
        }),
        transformOrigin: origins[direction],
        ...(direction === 'along' ? { width: size } : { height: size }),
        ...position,
      }}
    />
  );
}
