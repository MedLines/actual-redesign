import { useLayoutEffect, useRef, type RefObject } from 'react';

import { theme } from '../theme';

import { ticksAfter } from './barLength';
import { play, readPixels, type PlayOptions } from './movement/play';
import { cameAlone, wasPressed } from './movement/watch';

/** Bars of a chart start one just after the other. All of them are there within half a second. */
function delayOf(element: Element): number {
  const slot = element.closest('[data-slot], li, [role="row"]');
  const slots = slot?.parentElement?.children;
  if (!slot || !slots) return 0;
  const step = Math.min(14, 200 / slots.length);
  return Math.min(200, Array.prototype.indexOf.call(slots, slot) * step);
}

const measuring: (() => () => void)[] = [];
/**
 * Every bar that changed measures first, and only then they all move. One by
 * one, each movement would make the browser work out the page again.
 */
function measureTogether(measure: () => () => void): void {
  if (measuring.push(measure) > 1) return;
  queueMicrotask(() => {
    const moves = measuring.splice(0).map(each => each());
    for (const start of moves) start();
  });
}

type LengthMotion = {
  axis?: 'X' | 'Y';
  corner?: 'bar' | 'check';
  /** For a bar that isn't drawn exactly as long as its `length`: its pixels in a track of that width. */
  drawn?: (length: number, track: number) => number;
  /** The ticks behind the bar. Its end uncovers them as it moves. */
  uncovers?: RefObject<Element | null>;
};

/**
 * Moves a bar from its old length to its new one, and from nothing when a
 * switch brings another chart. What comes with a page or a pop-up is there
 * already. `length` is in any unit, as long as it stays the same one.
 */
export function useLengthMotion(
  ref: RefObject<HTMLElement | null>,
  length: number,
  { axis = 'X', corner = 'bar', drawn, uncovers }: LengthMotion = {},
): void {
  const previous = useRef<number | null>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    const isNew = previous.current === null;
    // The bar of a new row or column comes in with it, as long as it is.
    const grows =
      element &&
      cameAlone(element) &&
      !element.closest('[data-moves="cell"], [data-moves="row"]');
    const from = previous.current ?? (grows ? 0 : length);
    previous.current = length;
    if (!element || !wasPressed() || from === length || length === 0) return;
    const ticks = uncovers?.current;
    const go = (start: number, end: number) => {
      // Drawn longer than it is, its round ends would get longer too.
      if (start > end && !element.style.borderRadius) {
        const round = readPixels(theme.corner[corner]);
        const squeezed = `${(round * end) / start}px`;
        play(
          element,
          {
            borderRadius:
              axis === 'X'
                ? `${squeezed} / ${round}px`
                : `${round}px / ${squeezed}`,
          },
          { borderRadius: `${round}px` },
          { curve: 'move' },
        );
      }
      const timing: PlayOptions =
        isNew && from === 0
          ? { time: 'grow', delay: delayOf(element) }
          : { curve: 'move' };
      play(
        element,
        { transform: `scale${axis}(${start / end})` },
        { transform: `scale${axis}(1)` },
        timing,
      );
      if (ticks)
        play(
          ticks,
          { clipPath: ticksAfter(`${start}px`) },
          { clipPath: ticksAfter(`${end}px`) },
          timing,
        );
    };
    if (!drawn) return go(from, length);
    measureTogether(() => {
      const track = element.parentElement?.clientWidth ?? 0;
      return () => go(drawn(from, track), drawn(length, track));
    });
  }, [ref, length, axis, corner, drawn, uncovers]);
}
