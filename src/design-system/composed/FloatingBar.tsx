import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { prefersLessMotion } from '../internal/movement/play';
import { Amount } from '../primitives/Amount';
import { media, theme } from '../theme';

const { color, corner, shadow, space, text, weight } = theme;

type FloatingBarProps = {
  /** What the amount is, `Difference`. */
  label: string;
  /** Whole cents. */
  value: number;
  /** A word about it, `Matches the bank`. */
  detail?: string;
  /** `Button`s. The first with `variant="light"`, others with `variant="onPopover"`. */
  children: ReactNode;
};

const barClass = css({
  position: 'sticky',
  zIndex: 5,
  bottom: space[24],
  display: 'flex',
  alignItems: 'center',
  gap: space[16],
  width: 'fit-content',
  minWidth: '360px',
  minHeight: '56px',
  margin: `${space[16]} auto 0`,
  padding: `0 ${space[8]} 0 ${space[20]}`,
  borderRadius: corner.full,
  background: color.popover,
  boxShadow: shadow.popover,
  color: color.onPopover,
  [media.phone]: {
    position: 'fixed',
    bottom: '96px',
    insetInline: space[12],
    width: 'auto',
    minWidth: 0,
    minHeight: space[64],
    margin: 0,
  },
});
const valueClass = css({
  display: 'grid',
  marginRight: 'auto',
  lineHeight: space[20],
});
const quietClass = css({
  fontSize: text.small,
  fontWeight: weight.regular,
  lineHeight: space[16],
  opacity: 0.7,
});

/** What was chosen by holding it may be where the bar comes up. */
function keepChosenInSight(bar: HTMLDivElement | null): void {
  const chosen = document.querySelector('li[data-chosen]');
  if (!bar || !chosen) return;
  const { top } = bar.getBoundingClientRect();
  const hidden = chosen.getBoundingClientRect().bottom - top;
  if (hidden <= 0) return;
  window.scrollBy({
    top: hidden + parseInt(space[12], 10),
    behavior: prefersLessMotion() ? 'auto' : 'smooth',
  });
}

/** Keeps an amount and its buttons in sight while you work through a long list: reconciling, or a selection on a phone. */
export function FloatingBar({
  label,
  value,
  detail,
  children,
}: FloatingBarProps) {
  return (
    <div
      ref={keepChosenInSight}
      role="group"
      aria-label={label}
      className={barClass}
      data-floating-bar
    >
      <span className={valueClass}>
        <span className={quietClass}>{label}</span>
        <Amount value={value} />
      </span>
      {detail !== undefined && <span className={quietClass}>{detail}</span>}
      {children}
    </div>
  );
}
