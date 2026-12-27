import { css } from '@emotion/css';

import { theme } from '../theme';

import { onlyWhereItFits } from './fitsWords';

type ChartValueProps = {
  text: string;
  /** How far up the chart it stands, from 0 to 1. */
  height: number;
  /** How many parts are stacked below it, with a pixel between each two. */
  parts?: number;
};

const placeClass = css({
  position: 'absolute',
  zIndex: 2,
  insetInline: 0,
  containerType: 'inline-size',
  color: theme.color.ink,
  fontSize: theme.text.small,
  fontWeight: theme.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.space[20],
  textAlign: 'center',
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
});

/** The value of one column or point, written above it. */
export function ChartValue({ text, height, parts = 1 }: ChartValueProps) {
  return (
    <span
      className={placeClass}
      style={{ bottom: `calc(${height * 100}% + ${Math.max(parts - 1, 0)}px)` }}
      aria-hidden
    >
      <span className={onlyWhereItFits(text.length)}>{text}</span>
    </span>
  );
}
