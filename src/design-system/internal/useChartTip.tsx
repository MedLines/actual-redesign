import {
  useEffect,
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

type Tip = { mark: Element; text: string; x: number; y: number };
const edge = 96;

/** What a mark says and where it stands, as it is drawn now. */
function readTip(mark: Element): Tip {
  const box = mark.getBoundingClientRect();
  const middle = box.left + box.width / 2;
  return {
    mark,
    text: mark.getAttribute('data-tip') ?? '',
    x: Math.min(window.innerWidth - edge, Math.max(edge, middle)),
    y: Math.max(48, box.top),
  };
}

/** One tip for a whole chart. It stands above the mark you point at, and never past the edge of the window. */
export function useChartTip(): {
  tipFor: (text: string) => {
    'data-tip': string;
    onPointerEnter: (event: PointerEvent) => void;
    onPointerLeave: () => void;
    onFocus: (event: FocusEvent) => void;
    onBlur: () => void;
  };
  tip: ReactNode;
} {
  const [tip, setTip] = useState<Tip | null>(null);
  const mark = tip?.mark;
  // The page may change under a pointer that rests on it, and no event tells.
  useEffect(() => {
    if (!mark) return;
    const observer = new MutationObserver(() => {
      setTip(shown => {
        const now = mark.isConnected ? readTip(mark) : null;
        const isSame =
          now?.text === shown?.text &&
          now?.x === shown?.x &&
          now?.y === shown?.y;
        return isSame ? shown : now;
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-tip'],
    });
    return () => observer.disconnect();
  }, [mark]);
  const hide = () => setTip(null);
  return {
    tipFor: text => ({
      'data-tip': text,
      onPointerEnter: event => setTip(readTip(event.currentTarget)),
      onPointerLeave: hide,
      onFocus: event => setTip(readTip(event.currentTarget)),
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
