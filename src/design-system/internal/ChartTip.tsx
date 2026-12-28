import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { theme } from '../theme';

type ChartTipProps = {
  text: string;
  /** What it stands above, in the window. */
  place: { middle: number; top: number; bottom: number };
};

const tipClass = css({
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: 150,
  // As wide as its words, also beside the edge of the window.
  width: 'max-content',
  maxWidth: `min(280px, calc(100vw - ${theme.space[16]}))`,
  padding: `${theme.space[8]} ${theme.space[12]}`,
  borderRadius: theme.corner.menu,
  background: theme.color.popover,
  color: theme.color.onPopover,
  fontSize: theme.text.small,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'pre-line',
  pointerEvents: 'none',
  ...motion.steady,
  ...motion.fadeIn,
});

/** To the edge of the window and to the mark. */
const GAP = 8;

/** The tip of a chart: above its mark, or below where there is no room above. */
export function ChartTip({ text, place }: ChartTipProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tip = ref.current;
    if (!tip) return;
    const { offsetWidth: width, offsetHeight: height } = tip;
    const furthest = window.innerWidth - width - GAP;
    const above = place.top - height - GAP;
    tip.style.left = `${Math.max(GAP, Math.min(furthest, place.middle - width / 2))}px`;
    tip.style.top = `${above < GAP ? place.bottom + GAP : above}px`;
  }, [text, place]);
  return createPortal(
    <div ref={ref} className={tipClass} aria-hidden>
      {text}
    </div>,
    document.body,
  );
}
