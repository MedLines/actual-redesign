import { useRef } from 'react';

import { css } from '@emotion/css';

import { theme } from '../theme';

import { useLengthMotion } from './useLengthMotion';

const { color, corner } = theme;

export const thinColor = `color-mix(in srgb, ${color.ink} 31%, ${color.card})`;

const thinClass = css({
  display: 'block',
  height: '4px',
  borderRadius: corner.bar,
  background: thinColor,
  transformOrigin: '0 50%',
});

/** The grey bar under another one, for the value it is compared with. `length` goes from 0 to 1. */
export function ThinBar({ length }: { length: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLengthMotion(ref, length);
  return (
    <span
      ref={ref}
      className={thinClass}
      style={{ width: `${length * 100}%` }}
    />
  );
}
