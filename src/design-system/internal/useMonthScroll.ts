import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

import { prefersLessMotion } from '../motion';

import { wasPressed } from './movement/watch';

type Sight = {
  /** Whether there are months out of sight on that side. */
  hasBefore: boolean;
  hasAfter: boolean;
  /** The year that stays at the start while its months pass behind it. */
  stuckYear: string | null;
  /** Where the month it is now went, when it is out of sight. */
  currentSide: 'start' | 'end' | null;
};

/** How much of a screen of months an arrow goes on. The last one stays in sight, to hold on to. */
const PAGE_SHARE = 0.8;

/** How far along the strip it starts, whatever it stands in. */
const startOf = (strip: HTMLElement, element: HTMLElement) =>
  element.getBoundingClientRect().left -
  strip.getBoundingClientRect().left +
  strip.scrollLeft;
const middleOf = (strip: HTMLElement, element: HTMLElement) =>
  startOf(strip, element) + element.offsetWidth / 2;

function lookAt(strip: HTMLElement): Sight {
  const { scrollLeft: start, clientWidth, scrollWidth } = strip;
  const now = strip.querySelector<HTMLElement>('[data-now]');
  const middle = now && middleOf(strip, now);
  const isBefore = middle !== null && middle < start;
  const isAfter = middle !== null && middle > start + clientWidth;
  const stuck = [
    ...strip.querySelectorAll<HTMLElement>('[data-year]'),
  ].findLast(year => startOf(strip, year) <= start + 1);
  return {
    stuckYear: stuck?.dataset.year ?? null,
    hasBefore: start > 1,
    hasAfter: start + clientWidth < scrollWidth - 1,
    currentSide: isBefore ? 'start' : isAfter ? 'end' : null,
  };
}

/** Which months of a `MonthStrip` are in sight, and how to get to the others. */
export function useMonthScroll(
  stripRef: RefObject<HTMLDivElement | null>,
  selected: readonly string[],
  count: number,
) {
  const [sight, setSight] = useState<Sight>({
    hasBefore: false,
    hasAfter: false,
    stuckYear: null,
    currentSide: null,
  });
  const hasStarted = useRef(false);

  const note = () => {
    if (!stripRef.current) return;
    const next = lookAt(stripRef.current);
    const isSame = (Object.keys(next) as (keyof Sight)[]).every(
      key => next[key] === sight[key],
    );
    if (!isSame) setSight(next);
  };
  const goTo = (left: number, isSmooth = true) =>
    stripRef.current?.scrollTo?.({
      left,
      behavior:
        isSmooth && wasPressed() && !prefersLessMotion() ? 'smooth' : 'instant',
    });
  const centre = (month: string, isSmooth?: boolean) => {
    const strip = stripRef.current;
    const element = strip?.querySelector<HTMLElement>(
      `[data-month="${month}"]`,
    );
    if (strip && element)
      goTo(middleOf(strip, element) - strip.clientWidth / 2, isSmooth);
  };

  /** The chosen months come into sight with one more on each side. While they are, nothing moves. */
  const follow = useEffectEvent(() => {
    const strip = stripRef.current;
    const [chosen] = selected;
    if (!strip || !chosen || count === 0) return;
    if (!hasStarted.current) {
      hasStarted.current = true;
      centre(chosen, false);
    } else {
      const shown = selected.flatMap(
        month =>
          strip.querySelector<HTMLElement>(`[data-month="${month}"]`) ?? [],
      );
      const room = shown[0]?.offsetWidth ?? 0;
      const first = Math.min(...shown.map(month => startOf(strip, month)));
      const last = Math.max(
        ...shown.map(month => startOf(strip, month) + month.offsetWidth),
      );
      const { scrollLeft, clientWidth } = strip;
      if (
        first - 1.5 * room < scrollLeft ||
        last + room > scrollLeft + clientWidth
      )
        centre(chosen);
    }
    note();
  });
  const chosenMonths = selected.join();
  useLayoutEffect(() => follow(), [chosenMonths, count]);

  const noteAgain = useEffectEvent(note);
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => noteAgain());
    observer.observe(strip);
    return () => observer.disconnect();
  }, [stripRef]);

  return {
    ...sight,
    note,
    /** Brings a month to the middle. */
    show: (month: string) => centre(month),
    turnPage: (direction: 1 | -1) => {
      const strip = stripRef.current;
      if (strip)
        goTo(strip.scrollLeft + direction * strip.clientWidth * PAGE_SHARE);
    },
  };
}
