import { useRef } from 'react';

import { css } from '@emotion/css';

import { useFollow } from '../motion';
import { theme } from '../theme';

export type ChartReferenceValue = {
  /** In the unit of the columns. */
  value: number;
  /** `Usual`, or a few words for `line`. */
  label: string;
  /** `line` carries its words on top, `dotted` has one word at the side. */
  look?: 'line' | 'dotted';
};

type ChartReferenceProps = {
  reference: ChartReferenceValue;
  /** How far up the chart it stands, from 0 to 1. */
  height: number;
};

const { color, space, text, weight } = theme;

export const referenceSide = '40px';
const lineClass = css({
  position: 'absolute',
  zIndex: 1,
  insetInline: 0,
  borderTop: `1px solid ${color.ink}`,
  fontSize: text.small,
  fontWeight: weight.medium,
  lineHeight: space[16],
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
  '& > span': { position: 'absolute', bottom: space[2], left: 0 },
});
const dottedClass = css({
  '&&': {
    borderTop: `1.5px dotted color-mix(in srgb, ${color.ink} 45%, transparent)`,
    color: color.inkDim,
    fontWeight: weight.regular,
  },
  '& > span': { right: '100%', bottom: 'auto', left: 'auto', top: '-9px' },
  '& > span > span': { display: 'block', width: referenceSide },
});

/** A value every column can be compared with. */
export function ChartReference({
  reference: { label, look = 'line' },
  height,
}: ChartReferenceProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useFollow(ref, height, 'Y');
  return (
    <span
      ref={ref}
      className={`${lineClass} ${look === 'dotted' ? dottedClass : ''}`}
      style={{ bottom: `${height * 100}%` }}
      aria-hidden
    >
      <span>
        <span>{label}</span>
      </span>
    </span>
  );
}
