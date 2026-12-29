import { useLayoutEffect, useRef, type RefObject } from 'react';

import { keyframes } from '@emotion/css';

import { ticksAfter } from './internal/barLength';
import {
  play as move,
  readPixels,
  type PlayOptions,
} from './internal/movement/play';
import { cameAlone, wasPressed } from './internal/movement/watch';
import { media, theme } from './theme';

export { prefersLessMotion } from './internal/movement/play';

/**
 * All movement in the app. Things move by `transform` and `opacity`, and only the
 * round end of a bar by its corner. Nothing waits for a movement to end, and nothing plays on the first load or after a key.
 * People who want less movement get a short fade instead.
 */

const fadeIn = keyframes({ from: { opacity: 0 } });
const fadeOut = keyframes({ to: { opacity: 0 } });
// From where the press was, when `useFromPress` says so.
const way = 'translate(var(--from-x, 0px), var(--from-y, 0px))';
const comeCloser = keyframes({ from: { transform: `${way} scale(0.97)` } });
const listIn = keyframes({ from: { opacity: 0, transform: 'scale(0.98)' } });
const scaleOut = keyframes({
  to: { opacity: 0, transform: `${way} scale(0.97)` },
});
const riseIn = keyframes({ from: { transform: 'translateY(100%)' } });
const sinkOut = keyframes({ to: { transform: 'translateY(100%)' } });
const lift = keyframes({ from: { opacity: 0, transform: 'translateY(16px)' } });
const arrive = keyframes({
  from: { opacity: 0, transform: 'translateY(12px)' },
});
const digitInUp = keyframes({
  from: { opacity: 0, transform: 'translateY(70%)' },
});
const digitOutUp = keyframes({
  to: { opacity: 0, transform: 'translateY(-70%)' },
});
const digitInDown = keyframes({
  from: { opacity: 0, transform: 'translateY(-70%)' },
});
const digitOutDown = keyframes({
  to: { opacity: 0, transform: 'translateY(70%)' },
});

const turn = keyframes({ to: { rotate: '360deg' } });
const pulse = keyframes({ '50%': { opacity: 0.45 } });

const goneAtEnd = keyframes({
  '0%, 95%': { opacity: 1 },
  '100%': { opacity: 0 },
});

const goneAtStart = keyframes({
  '0%': { opacity: 0 },
  '5%, 100%': { opacity: 1 },
});

const { duration, ease } = theme;
const play = (
  name: string,
  time: keyof typeof duration,
  curve: keyof typeof ease = 'out',
  calm = fadeIn,
) => ({
  animation: `${name} ${duration[time]} ${ease[curve]} both`,
  [media.lessMotion]: {
    animation: `${calm} ${duration.fast} ${ease.out} both`,
  },
});

/** What someone opened or closed with a key is there or gone at once. */
const notByKey = <Movement extends object>(movement: Movement) => ({
  ...movement,
  'html[data-by-key] &': { animation: 'none' },
});
const still = {
  [media.lessMotion]: { transition: 'none' },
  'html[data-by-key] &': { transition: 'none' },
};

const after = (time: number) => ({ animationDelay: `${time}ms` });

/** Digits wait for money that is still on its way. See `sendMoney`. */
const whenItArrives = (movement: ReturnType<typeof play>) => ({
  ...movement,
  animationDelay: 'var(--roll-delay, 0ms)',
});

export const motion = {
  whileMoreBefore: {
    animation: `${goneAtStart} linear both`,
    animationTimeline: 'scroll(nearest inline)',
  },
  /** The edge of something that scrolls sideways: there until the end is reached. Follows the scrolling, not time. */
  whileMoreFollows: {
    animation: `${goneAtEnd} linear both`,
    animationTimeline: 'scroll(nearest inline)',
  },
  /** The same at the bottom of something that scrolls down. */
  whileMoreBelow: {
    animation: `${goneAtEnd} linear both`,
    animationTimeline: 'scroll(nearest block)',
  },
  /** A press: the control gives way a little. */
  press: {
    transition: `transform ${duration.fast} ${ease.out}`,
    '&[data-pressed]': { transform: 'scale(0.97)' },
    [media.lessMotion]: { transition: 'none' },
  },
  /** Something that goes from one place or length to another. */
  move: {
    transition: `transform ${duration.move} ${ease.move}`,
    ...still,
  },
  /** The pill of a switch, which React Aria moves by position and size. */
  slide: {
    transition: `translate ${duration.move} ${ease.move}, width ${duration.move} ${ease.move}`,
    ...still,
  },
  /** A change of colour, for hover and choice. */
  tint: {
    transition: `background-color ${duration.fast} ${ease.out}, color ${duration.fast} ${ease.out}`,
  },
  /** What is loading breathes, until it is there. Most of it is there at once, so this waits a moment and never just flashes. */
  pulse: {
    animation: `${fadeIn} ${duration.fast} ${ease.out} ${duration.move} both, ${pulse} ${duration.breath} ${ease.move} ${duration.sheet} infinite`,
    [media.lessMotion]: { animation: 'none' },
  },
  turn: {
    animation: `${turn} ${duration.turn} linear infinite`,
    [media.lessMotion]: { animation: 'none' },
  },
  /** The parts of the first page someone sees, one just after the other. */
  arrive: {
    '& > *': play(arrive, 'sheet', 'sheet'),
    '& > :nth-child(2)': after(60),
    '& > :nth-child(n + 3)': after(120),
  },
  /**
   * For everything that opens over the page. The browser draws text in a moving
   * box in another way than on the page, so without this the letters jump by a
   * pixel when the movement ends. This keeps the first way.
   */
  steady: { willChange: 'transform' },
  /** Something small that is there for a while. */
  appear: play(fadeIn, 'fast'),
  fadeIn: notByKey(play(fadeIn, 'fast')),
  fadeOut: notByKey(play(fadeOut, 'fast', 'out', fadeOut)),
  /** There at once, and it lands within a quarter of a second. */
  dialogIn: notByKey({
    ...play(fadeIn, 'fast'),
    animation: `${fadeIn} ${duration.fast} ${ease.out} both, ${comeCloser} ${duration.move} ${ease.out} both`,
  }),
  dialogOut: notByKey(play(scaleOut, 'fast', 'out', fadeOut)),
  listIn: notByKey(play(listIn, 'fast')),
  sheetIn: notByKey(play(riseIn, 'sheet', 'sheet')),
  sheetOut: notByKey(play(sinkOut, 'move', 'sheet', fadeOut)),
  toastIn: play(lift, 'move'),
  digitInUp: whenItArrives(play(digitInUp, 'move')),
  digitOutUp: whenItArrives(play(digitOutUp, 'move')),
  digitInDown: whenItArrives(play(digitInDown, 'move')),
  digitOutDown: whenItArrives(play(digitOutDown, 'move')),
} as const;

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
        move(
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
      move(
        element,
        { transform: `scale${axis}(${start / end})` },
        { transform: `scale${axis}(1)` },
        timing,
      );
      if (ticks)
        move(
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

/** Something small that gets another place goes there, such as the cents when their number gets longer. `cause` is what can move it. */
export function useFollow(
  ref: RefObject<HTMLElement | null>,
  cause: number | string,
  axis: 'X' | 'Y' = 'X',
): void {
  const previous = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const { offsetLeft, offsetTop } = ref.current;
    const place = axis === 'X' ? offsetLeft : offsetTop;
    const way = (previous.current ?? place) - place;
    previous.current = place;
    if (way === 0 || !wasPressed()) return;
    move(
      ref.current,
      { transform: `translate${axis}(${way}px)` },
      { transform: 'none' },
      { curve: 'move' },
    );
  }, [ref, cause, axis]);
}

let popping = 0;

/** A check that was just set pops. Several at once go one after the other. */
export function usePop(ref: RefObject<Element | null>, state: string): void {
  const previous = useRef(state);
  useLayoutEffect(() => {
    if (previous.current === state) return;
    previous.current = state;
    if (!ref.current || !wasPressed()) return;
    if (popping === 0) requestAnimationFrame(() => (popping = 0));
    const delay = Math.min(popping++, 14) * 24;
    move(
      ref.current,
      { transform: 'scale(0.5)' },
      { transform: 'none' },
      { curve: 'pop', delay },
    );
  }, [ref, state]);
}
