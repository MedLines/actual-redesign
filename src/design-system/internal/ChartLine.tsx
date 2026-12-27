import { css } from '@emotion/css';

import { theme, type Hue } from '../theme';

import { extentOf } from './chartScale';

type ChartLineProps = {
  /** One value for each slot of the chart. A missing one leaves a gap. */
  values: readonly (number | undefined)[];
  hue?: Hue;
};

const lineClass = css({
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  overflow: 'visible',
  pointerEvents: 'none',
});

/** A line over bars, on a scale of its own that uses the whole height. */
export function ChartLine({ values, hue }: ChartLineProps) {
  const { low, range } = extentOf(values.filter(value => value !== undefined));
  const step = 100 / values.length;
  let isDrawing = false;
  const path = values
    .map((value, index) => {
      if (value === undefined) {
        isDrawing = false;
        return '';
      }
      const command = isDrawing ? 'L' : 'M';
      isDrawing = true;
      return `${command}${(index + 0.5) * step} ${100 - ((value - low) / range) * 100}`;
    })
    .join('');
  return (
    <svg
      className={lineClass}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      data-hue={hue}
      aria-hidden
    >
      <path
        d={path}
        fill="none"
        stroke={theme.color.card}
        strokeWidth={5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={path}
        fill="none"
        stroke={hue ? theme.hue.base : theme.color.ink}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
