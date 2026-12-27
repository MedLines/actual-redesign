import { useLayoutEffect, type RefObject } from 'react';

import { media } from '../theme';

const margin = 8;
const isPhone = () =>
  window.matchMedia?.(media.phone.replace('@media ', '')).matches;

/** Puts a dialog below what opened it, or above it when only that has room, and never past the edge of the window. */
export function useBesideAnchor(
  boxRef: RefObject<HTMLElement | null>,
  anchorRef: RefObject<Element | null> | undefined,
  isOpen: boolean,
): void {
  useLayoutEffect(() => {
    if (!isOpen || isPhone()) return;
    // The box is drawn in a portal, after this effect.
    const frame = requestAnimationFrame(() => {
      const box = boxRef.current;
      const anchor = anchorRef?.current?.getBoundingClientRect();
      if (!box || !anchor || anchor.width === 0) return;
      const { offsetWidth: width, offsetHeight: height } = box;
      const below = anchor.bottom + margin;
      const above = anchor.top - margin - height;
      const lowest = window.innerHeight - height - margin;
      // Where neither fits it stays near what opened it, as low as it can.
      const top = below > lowest && above >= margin ? above : below;
      // The veil ends where the scrollbar of the page starts.
      const room = box.parentElement?.clientWidth ?? window.innerWidth;
      const furthest = room - width - margin;
      // It grows out of what opened it.
      const fromLeft = anchor.left + anchor.width / 2;
      const boxLeft = Math.max(margin, Math.min(anchor.left, furthest));
      box.style.transformOrigin = `${fromLeft - boxLeft}px ${top === above ? '100%' : '0'}`;
      box.dataset.beside = '';
      box.style.top = `${Math.max(margin, Math.min(top, lowest))}px`;
      box.style.left = `${boxLeft}px`;
    });
    return () => cancelAnimationFrame(frame);
  }, [boxRef, anchorRef, isOpen]);
}
