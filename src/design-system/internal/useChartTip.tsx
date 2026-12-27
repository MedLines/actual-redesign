import {
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

import { css } from '@emotion/css';

import { theme } from '../theme';

const tipClass = css({
  position: 'fixed',
  zIndex: 150,
  maxWidth: '280px',
  padding: `${theme.space[8]} ${theme.space[12]}`,
  borderRadius: theme.corner.menu,
  background: theme.color.popover,
  color: theme.color.onPopover,
  fontSize: theme.text.small,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'pre-line',
  pointerEvents: 'none',
  transform: 'translate(-50%, calc(-100% - 8px))',
});

type Tip = { text: string; x: number; y: number };
const edge = 96;

/** One tip for a whole chart. It stands above the mark you point at, and never past the edge of the window. */
export function useChartTip(): {
  tipFor: (text: string) => {
    onPointerEnter: (event: PointerEvent) => void;
    onPointerLeave: () => void;
    onFocus: (event: FocusEvent) => void;
    onBlur: () => void;
  };
  tip: ReactNode;
} {
  const [tip, setTip] = useState<Tip | null>(null);
  const show = (text: string, element: Element) => {
    const mark = element.getBoundingClientRect();
    const middle = mark.left + mark.width / 2;
    setTip({
      text,
      x: Math.min(window.innerWidth - edge, Math.max(edge, middle)),
      y: Math.max(48, mark.top),
    });
  };
  const hide = () => setTip(null);
  return {
    tipFor: text => ({
      onPointerEnter: event => show(text, event.currentTarget),
      onPointerLeave: hide,
      onFocus: event => show(text, event.currentTarget),
      onBlur: hide,
    }),
    tip:
      tip &&
      createPortal(
        <div
          className={tipClass}
          style={{ left: tip.x, top: tip.y }}
          aria-hidden
        >
          {tip.text}
        </div>,
        document.body,
      ),
  };
}
