import { useLayoutEffect, useRef, type RefObject } from 'react';

import { keyframes } from '@emotion/css';

import { media, theme } from './theme';

/**
 * All movement in the app. Only `transform` and `opacity` move, nothing waits
 * for a movement to end, and nothing plays on the first load.
 */

const fadeIn = keyframes({ from: { opacity: 0 } });
const fadeOut = keyframes({ to: { opacity: 0 } });
const scaleIn = keyframes({ from: { opacity: 0, transform: 'scale(0.97)' } });
const listIn = keyframes({ from: { opacity: 0, transform: 'scale(0.98)' } });
const scaleOut = keyframes({ to: { opacity: 0, transform: 'scale(0.99)' } });
const riseIn = keyframes({ from: { transform: 'translateY(100%)' } });
const sinkOut = keyframes({ to: { transform: 'translateY(100%)' } });
const lift = keyframes({ from: { opacity: 0, transform: 'translateY(16px)' } });
const drop = keyframes({ to: { opacity: 0, transform: 'translateY(8px)' } });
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
) => ({
  animation: `${name} ${duration[time]} ${ease[curve]} both`,
  [media.lessMotion]: { animation: 'none' },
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
    [media.lessMotion]: { transition: 'none' },
  },
  /** The pill of a switch, which React Aria moves by position and size. */
  slide: {
    transition: `translate ${duration.move} ${ease.move}, width ${duration.move} ${ease.move}`,
    [media.lessMotion]: { transition: 'none' },
  },
  /** A change of colour, for hover and choice. */
  tint: {
    transition: `background-color ${duration.fast} ${ease.out}, color ${duration.fast} ${ease.out}`,
  },
  /** What is loading breathes, until it is there. */
  pulse: {
    animation: `${pulse} ${duration.breath} ${ease.move} infinite`,
    [media.lessMotion]: { animation: 'none' },
  },
  turn: {
    animation: `${turn} ${duration.turn} linear infinite`,
    [media.lessMotion]: { animation: 'none' },
  },
  fadeIn: play(fadeIn, 'fast'),
  fadeOut: play(fadeOut, 'fast'),
  dialogIn: play(scaleIn, 'move'),
  dialogOut: play(scaleOut, 'fast'),
  listIn: play(listIn, 'fast'),
  sheetIn: play(riseIn, 'sheet', 'sheet'),
  sheetOut: play(sinkOut, 'move', 'sheet'),
  toastIn: play(lift, 'move'),
  toastOut: play(drop, 'fast'),
  digitInUp: play(digitInUp, 'move'),
  digitOutUp: play(digitOutUp, 'move'),
  digitInDown: play(digitInDown, 'move'),
  digitOutDown: play(digitOutDown, 'move'),
} as const;

/** Whether the person asked their computer for less movement. */
export function prefersLessMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Nothing plays on the first load, so charts only grow in after a first press or key.
let hasInteracted = false;
if (typeof window !== 'undefined') {
  const note = () => {
    hasInteracted = true;
  };
  window.addEventListener('pointerdown', note, { capture: true, once: true });
  window.addEventListener('keydown', note, { capture: true, once: true });
}

let timing: KeyframeAnimationOptions | undefined;
/** Read once: to ask again for every bar makes the browser work out the whole page each time. */
function moveTiming(): KeyframeAnimationOptions {
  if (!timing) {
    const style = getComputedStyle(document.documentElement);
    timing = {
      duration: parseFloat(style.getPropertyValue('--duration-move')),
      easing: style.getPropertyValue('--ease-move') || 'ease-out',
    };
  }
  return timing;
}

/**
 * Moves a bar from its old length to its new one, and from nothing when it
 * comes in. `length` is in any unit, as long as it stays the same one.
 */
export function useLengthMotion(
  ref: RefObject<Element | null>,
  length: number,
  axis: 'X' | 'Y' = 'X',
): void {
  const previous = useRef(hasInteracted ? 0 : length);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = length;
    const element = ref.current;
    if (!element || from === length || length === 0 || prefersLessMotion())
      return;
    element.animate?.(
      [
        { transform: `scale${axis}(${from / length})` },
        { transform: `scale${axis}(1)` },
      ],
      moveTiming(),
    );
  }, [ref, length, axis]);
}
